import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/client";

import { Payment, Preference } from "mercadopago";
import { PrismaSubjectToCompanyRepository } from "src/infrastructure/persistence/prisma/CompanyTenant/subjectToCompany/subjectToCompany.repository";
import { PrismaMarketplaceRepository } from "src/infrastructure/persistence/prisma/app/payments/Marketplace/Marketplace.repository";
import { PrismaPaymentCompanyRepository } from "src/infrastructure/persistence/prisma/app/payments/payment.company.repository";


@Injectable()
export class MarketplaceUseCase {

    private readonly client: Preference;
    private readonly paymentClient: Payment;

    constructor(
        // private readonly MarketplaceRepository: PrismaMarketplaceRepository,
        private readonly PaymentCompanyRepository: PrismaPaymentCompanyRepository,
        private readonly SubjectToCompanyRepository: PrismaSubjectToCompanyRepository
    ) {
        this.client = new Preference({
            accessToken: this.MRKPLACE_Access_Token,
        });

        this.paymentClient = new Payment({
            accessToken: this.MRKPLACE_Access_Token,
        });
    }

    private MRKPLACE_Access_Token = "APP_USR-3069241278519619-112302-20ca739049f6f29b0f4de5f9ba9594ac-2654669434";



    async createMarketplacePayment(items?: any, reservation?: string, savedPaymentId?: string, busid?: string) {
        try {
            const accessTokenCompany = await this.SubjectToCompanyRepository.companyTokens(busid!)

            const accessToken = accessTokenCompany.accessToken!
            // ACCESS TOKEN del DRIVER (vendedor)
            const sellerClient = new Preference({
                accessToken: accessToken
            });

            // Item de prueba (puedes reemplazarlo)
            const item = {
                id: items.id,
                title: items.title,
                description: items.description,
                quantity: 1,
                unit_price: items.unit_price,
                currency_id: "PEN",
            };

            // === Calcular comisión 5% ===
            const total = item.unit_price * item.quantity;
            const marketplaceFee = Number((total * 0.05).toFixed(2)); // 5%

            const response = await sellerClient.create({
                body: {
                    items: [item],
                    // Comisión automática
                    marketplace_fee: marketplaceFee,
                    payment_methods: {
                        excluded_payment_methods: [],
                        installments: 1,
                    },
                    back_urls: {
                        success: `com.fflorescuba.appreservas://Shedule/reservation/ReservationDetails?idReservation=${reservation}`,
                        failure: 'com.fflorescuba.appreservas://failure',
                        pending: 'com.fflorescuba.appreservas://pending',
                    },

                    external_reference: savedPaymentId,
                }
            });

            return response;

        } catch (err) {
            console.error("MercadoPago Marketplace Error:", err);
            throw new ForbiddenException("Error creando marketplace");
        }
    }


    /**
     * Procesar el pago (Webhook)
     */
    async processNotification(paymentData: any) {
        console.log("datos del webhook recibidos", paymentData)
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






    async checkDriverPaymentMethods() {
        /*  try {
             const url = "https://api.mercadopago.com/v1/payment_methods";
 
             const response = await fetch(url, {
                 method: "GET",
                 headers: {
                     Authorization: `Bearer ${this.Driver_Access_Token}`
                 }
             });
 
             const data = await response.json();
 
             return data;
         } catch (err) {
             console.error("Error consultando métodos de pago del Driver:", err);
             throw err;
         } */
    }

}
