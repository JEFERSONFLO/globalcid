import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import MercadoPagoConfig, { Payment, PreApproval } from 'mercadopago';
import { SubscriptionPaymentDto } from 'src/aplication/dtos/app/payments/mercadopago/create-subscription.dto';
import { CreateSubscriptionPlanDto } from 'src/aplication/dtos/app/payments/mercadopago/create-subscription-plan.dto';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { PrismaSubscriptionRepository } from 'src/infrastructure/persistence/prisma/app/payments/subcripcion.repository';

@Injectable()
export class SubscriptionUseCase {
    private client!: PreApproval;
    private paymentClient!: Payment;
    private webhookCache: Record<
        string,
        {
            subscription?: boolean;
            payment?: boolean;
            subscriptionData?: any;
            paymentData?: any;
        }
    > = {};

    constructor(
        private readonly subscriptionRepository: PrismaSubscriptionRepository,
        private readonly prismaMercadoPagoRepository: PrismaMercadoPagoRepository,
        private readonly configService: ConfigService,
    ) { }
    async onModuleInit() {
        const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway("SUBSCRIPTION");
        const accessToken = credentials?.mpAccessTokenProd!;
        /* const accessToken = this.configService.get<string>('TOKEN_ACCESS_SUB'); */
        if (!accessToken) console.error('MP_ACCESS_TOKEN not configured');

        const mpClient = new MercadoPagoConfig({ accessToken });
        this.client = new PreApproval(mpClient);
        this.paymentClient = new Payment(mpClient);
    }
    async createPreapproval(accountId: string, data: SubscriptionPaymentDto) {
        // 1. Obtener los datos del plan}
        console.log(accountId);
        const plan = await this.subscriptionRepository.firstSubcriptionPLan(
            Number(data.subscriptionId),
        );
        if (!plan) throw new Error('Plan no encontrado');

        // 2. Crear preaprobación en Mercado Pago
        const response = await this.client.create({
            body: {
                payer_email: data.payer_email,
                auto_recurring: {
                    frequency: 1,
                    frequency_type: 'months',
                    transaction_amount: plan.price, // usar precio del plan
                    currency_id: 'PEN',
                },
                reason: plan.name,
                back_url: 'https://globalcid.vynacode.com/Subscriptions/mp-callback',
                external_reference: accountId,
            },
        });

        // 3. Guardar suscripción en la DB
        const savedSub = await this.subscriptionRepository.save({
            userId: accountId,
            planCode: plan.planCode,
            price: plan.price,
            tripsAllowed: plan.tripsAllowed,
            tripsRemaining: plan.tripsAllowed,
            status: 'PENDING',
            preapprovalId: response.id,
            subscriptionPlanId: plan.id,
            startAt: new Date(),
            nextRenewal: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        });
        console.log('savedSub', savedSub);
        return {
            init_point: response.init_point,
            subscription: savedSub,
        };
    }

    async handleWebhook(subscriptionData: any) {
        if (!subscriptionData) return;

        const { type, data } = subscriptionData;
        let accountId: any;

        try {
            // Suscripción
            if (type === 'subscription_preapproval') {
                const subscriptionId = data.id;
                const subscription = await this.client.get({ id: subscriptionId });

                /*  console.dir(subscription, { depth: null, colors: true });
                         console.log('🔔 Estado de la suscripción:', subscription.status); */

                accountId = subscription.external_reference;
                /*     console.log('🆔 External Reference / Account ID:', accountId); */

                if (subscription.status === 'authorized') {
                    this.webhookCache[accountId] = this.webhookCache[accountId] || {};
                    this.webhookCache[accountId].subscription = true;
                    this.webhookCache[accountId].subscriptionData = subscription;
                } else {
                    return;
                }
            }

            // Pago
            if (type === 'payment') {
                const paymentId = data.id;
                const payment = await this.paymentClient.get({ id: paymentId });

                /*    console.dir(payment, { depth: null, colors: true });
                           console.log('💰 Estado del pago:', payment.status); */

                accountId = payment.external_reference;

                if (payment.status === 'approved') {
                    this.webhookCache[accountId] = this.webhookCache[accountId] || {};
                    this.webhookCache[accountId].payment = true;
                    this.webhookCache[accountId].paymentData = payment;
                } else {
                    return;
                }
            }

            // Solo cuando ambos estén validados
            if (
                accountId &&
                this.webhookCache[accountId]?.subscription &&
                this.webhookCache[accountId]?.payment
            ) {
                const sub = this.webhookCache[accountId].subscriptionData;
                const pay = this.webhookCache[accountId].paymentData;
                console.log(
                    '🎉 Todo validado! Suscripción y pago correctos.',
                    accountId,
                );
                const valid = await this.subscriptionRepository.validSubscription(
                    accountId,
                    sub.date_created,
                    sub.next_payment_date,
                    pay.payment_type_id,
                );
                delete this.webhookCache[accountId];
            }
        } catch (err) {
            console.error('❌ Error al procesar webhook: error creo pa ', err);
        }
    }

    async createSubscription(adminId: string, data: CreateSubscriptionPlanDto) {
        return this.subscriptionRepository.createSubscriptionPlan(adminId, data);
    }

    async getAllSubscriptionPlans() {
        return this.subscriptionRepository.findAllSubscriptionPlans();
    }
}

