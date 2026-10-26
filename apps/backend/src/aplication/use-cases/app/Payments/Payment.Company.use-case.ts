import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Decimal } from '@prisma/client/runtime/client';
import MercadoPagoConfig, { Payment, Preference } from 'mercadopago';
import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { PrismaPaymentCompanyRepository } from 'src/infrastructure/persistence/prisma/app/payments/payment.company.repository';

import { MarketplaceUseCase } from './Marketplace/Marketplace.use-case';
import { SubjectToCompanyUseCase } from '../../panelbus/CompanyTenant/subjectToCompany/subjectToCompany.use-case';

export interface PaymentInputCompany {
    reservationId: string;
    amount: number;
    status: 'pending' | 'approved' | 'failed';
    createdAt?: Date;
    preferenceId?: string | null;
}
@Injectable()
export class PaymentCompanyUseCase {
    private readonly client: Preference;
    private readonly paymentClient: Payment;
    constructor(
        private readonly PaymentCompanyRepository: PrismaPaymentCompanyRepository,
        private readonly prismaMercadoPagoRepository: PrismaMercadoPagoRepository,
        private readonly configService: ConfigService,
        private readonly subjecttocompanyUseCase: SubjectToCompanyUseCase,
        private readonly marketplaceUseCase: MarketplaceUseCase
    ) {
        const accessToken = this.configService.get<string>(
            'TOKEN_ACCESS_SUB',
        );
        if (!accessToken) {
            throw new Error('TOKEN_ACCESS_SUB not configured');
        }
        const mpClient = new MercadoPagoConfig({ accessToken });
        this.client = new Preference(mpClient);
        this.paymentClient = new Payment(mpClient);
    }

    async createPreference(userId: string, data: ConfirmReservationDto) {
        const reservation = await this.subjecttocompanyUseCase.reservationcompany(
            userId,
            data,
        );
        if (!reservation) {
            throw new Error('Paquete no encontrado');
        }

        const validate = await this.subjecttocompanyUseCase.validateBillingType(data.busId)

        console.log("el tipo del bus...", validate)

        const amount =
            !reservation.reservation.totalPrice ||
                Number(reservation.reservation.totalPrice) === 0
                ? Number(reservation.busAvailability.encomiendaCost)
                : Number(reservation.reservation.totalPrice);

        const paymentData: PaymentInputCompany = {
            reservationId: reservation.reservation.id,
            preferenceId: null,
            status: 'pending',
            amount: amount,
        };

        const savedPayment = await this.PaymentCompanyRepository.save(paymentData);

        const unitPrice =
            !reservation.reservation.totalPrice ||
                Number(reservation.reservation.totalPrice) === 0
                ? Number(reservation.busAvailability.encomiendaCost)
                : Number(reservation.reservation.totalPrice);

        const item = {
            id: reservation.reservation.id,
            title: 'Reserva programada',
            description: 'Reserva programada',
            quantity: 1,
            unit_price: unitPrice,
        };

        if (validate.billingType === "COMMISSION") {

            const response = await this.marketplaceUseCase.createMarketplacePayment(item, reservation.reservation.id, savedPayment.id, data.busId)
            console.log("respues si es tipo COMMISSION")
            return response
        }

        const response = await this.client
            .create({
                body: {
                    items: [
                        {
                            id: item.id,
                            title: item.title,
                            description: item.description,
                            quantity: item.quantity,
                            category_id: 'Packages',
                            unit_price: item.unit_price,
                            currency_id: 'PEN',
                        },
                    ],
                    payment_methods: {
                        excluded_payment_methods: [],
                        installments: 1,
                    },
                    back_urls: {
                        success: `com.fflorescuba.appreservas://Shedule/reservation/ReservationDetails?idReservation=${reservation.reservation.id}`,
                        failure: 'com.fflorescuba.appreservas://failure',
                        pending: 'com.fflorescuba.appreservas://pending',
                    },
                    external_reference: savedPayment.id,
                },
            })
            .then((res) => res)
            .catch((err) => {
                console.error('MercadoPago error:', err);
                throw err;
            });
        await this.PaymentCompanyRepository.updatePreferenceId(
            savedPayment.id,
            response.id!,
        );

        return response;
    }

    async handleWebhook(paymentData: any) {
        if (!paymentData || paymentData.type !== 'payment') return;
        // id que manda el webhook
        const paymentId = paymentData.data.id;
        // obtener detalle real desde MercadoPago
        const payment = await this.paymentClient.get({ id: paymentId });
        // aquí ya tienes el estado
        const status = payment.status; // approved | pending | rejected | etc
        const quantity = new Decimal(payment.transaction_amount || '');
        console.log('payment data axuliar', payment);
        const externalPaymentId = payment.external_reference;

        if (status === 'approved') {
            console.log('externalPaymentId pago', externalPaymentId);
            /* const datapayment = await this.paymentRepository.getId(externalPaymentId || ''); */

            /*  console.log('pago aprovado paaaass datapayment', datapayment?.id); */

            const payamentUpdate = await this.PaymentCompanyRepository.updateStatus(
                externalPaymentId || '',
                'approved',
            );
            console.log('payamentUpdate update data', payamentUpdate);
        }

        if (status === 'rejected') {
            await this.PaymentCompanyRepository.updateStatus(
                externalPaymentId || '',
                'rejected',
            );
        }
    }




}
