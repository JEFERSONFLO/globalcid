import { ConfigService } from '@nestjs/config';
import MercadoPagoConfig, { Payment, Preference } from 'mercadopago';
import { IndependentReservationDto } from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { PrismaPaymentIndependentRepository } from 'src/infrastructure/persistence/prisma/app/payments/payment.independent.repository';

import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/client';
import { IndependentUseCase } from '../../panelbus/CompanyTenant/independent/independent.use-case';

export interface PaymentInputCompany {
  reservationId: string;
  amount: number;
  status: 'pending' | 'approved' | 'failed';
  createdAt?: Date;
  preferenceId: string;
}
@Injectable()
export class PaymentsIndependentUseCase {
  private client!: Preference;
  private paymentClient!: Payment;
  constructor(
    private readonly PaymentIndependentRepository: PrismaPaymentIndependentRepository,
    private readonly prismaMercadoPagoRepository: PrismaMercadoPagoRepository,
    private readonly configService: ConfigService,
    private readonly independentUseCase: IndependentUseCase,
  ) { }
  async onModuleInit() {
    const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway("BUSINESS_SUBSCRIPTION");
    const accessToken = credentials?.mpAccessTokenProd;
    if (!accessToken) {
      //throw new Error('TOKEN_ACCESS_SUB not configured');
      return
    }

    const mpClient = new MercadoPagoConfig({ accessToken });
    this.client = new Preference(mpClient);
    this.paymentClient = new Payment(mpClient);
  }
  async createPreference(userId: string, data: IndependentReservationDto) {
    const reservation =
      await this.independentUseCase.reservationcompanyIndependent(userId, data);
    if (!reservation) {
      throw new Error('Paquete no encontrado');
    }
    const paymentData: PaymentInputCompany = {
      reservationId: reservation.id,
      preferenceId: '',
      status: 'pending',
      amount: Number(reservation.totalPrice!),
    };
    const savedPayment =
      await this.PaymentIndependentRepository.save(paymentData);

    const item = {
      id: reservation.id,
      title: 'Reserva programada',
      description: 'Reserva programada',
      quantity: 1,
      unit_price: Number(reservation.totalPrice!),
    };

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
          ], payment_methods: {
            excluded_payment_methods: [],
            installments: 1,
          },
          back_urls: {
            success: `com.fflorescuba.appreservas://Shedule/driver/Success`,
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
    await this.PaymentIndependentRepository.updatePreferenceId(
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

      const payamentUpdate =
        await this.PaymentIndependentRepository.updateStatus(
          externalPaymentId || '',
          'approved',
        );
      console.log('payamentUpdate update data', payamentUpdate);
    }

    if (status === 'rejected') {
      await this.PaymentIndependentRepository.updateStatus(
        externalPaymentId || '',
        'rejected',
      );
    }
  }

  async payoutToDriver(
    driver: string,
    pasajeroId: string,
    creditos: number,
    reservationId: string,
  ) {
    // calcular monto en soles
    const valorPorCredito = 2; // o sacarlo de tu config
    const amount = creditos * valorPorCredito;

    const conductor =
      await this.prismaMercadoPagoRepository.getDriverMPAccount(driver);

    // hacer payout usando SDK
    if (!conductor) {
      throw new Error(
        `No se encontró la cuenta de MercadoPago para el conductor ${driver}`,
      );
    }

    const mpClient = new MercadoPagoConfig({
      accessToken: conductor.accessToken, // del conductor
    });
    const paymentClient = new Payment(mpClient);

    const payment = await paymentClient.create({
      body: {
        transaction_amount: amount,
        description: `Viaje ${reservationId}`,
        payer: { email: 'test_user_2154494679021875321@testuser.com' },
        payment_method_id: 'visa',
        application_fee: 5, // lo que gana la plataforma
      },
    });

    // aquí podrías descontar los créditos del pasajero en tu DB
    /*     await this.paymentRepository.useCredits(pasajeroId, creditos); */

    return payment;
  }
}
