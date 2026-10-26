import { Injectable } from '@nestjs/common';
import {
  PaymentInput,
  PrismaPaymentsRepository,
} from 'src/infrastructure/persistence/prisma/app/payments/payments.repository';
import { ConfigService } from '@nestjs/config';
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { MercadoPagoPayment } from 'src/aplication/dtos/app/payments/mercadopago/mercado-pago-payment.dto';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { Decimal } from '@prisma/client/runtime/client';


@Injectable()
export class PaymentUseCase {
  private client!: Preference;
  private paymentClient!: Payment;
  constructor(
    private readonly paymentRepository: PrismaPaymentsRepository,
    private readonly prismaMercadoPagoRepository: PrismaMercadoPagoRepository,
    private readonly configService: ConfigService,
  ) {
  }

  async onModuleInit() {
    const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway("ONE_TIME");
    const accessToken = credentials?.mpAccessTokenProd!
    if (!accessToken) {
      console.error('MP_ACCESS_TOKEN not configured');
    }
    const mpClient = new MercadoPagoConfig({ accessToken });
    this.client = new Preference(mpClient);
    this.paymentClient = new Payment(mpClient);
  }
  async createPreference(userId: string, data: MercadoPagoPayment) {
    const pkg = await this.paymentRepository.Package(data.id);
    if (!pkg) {
      throw new Error('Paquete no encontrado');
    }
    const paymentData: PaymentInput = {
      userId: userId,
      credits: pkg.finalCredits,
      preferenceId: '',
      status: 'pending',
      amount: pkg.finalPrice,
      planId: pkg.id,
    };
    const savedPayment = await this.paymentRepository.save(paymentData);

    const item = {
      id: pkg.id,
      title: pkg.name,
      description: pkg.description,
      quantity: data.quantity,
      unit_price: pkg.finalPrice,
      credit: pkg.credits,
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
            success: 'com.fflorescuba.appreservas://sucess',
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
    await this.paymentRepository.updatePreferenceId(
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

      const payamentUpdate = await this.paymentRepository.updateStatus(
        externalPaymentId || '',
        'approved',
      );
      console.log('payamentUpdate update data', payamentUpdate);
      const creditosUpdate = await this.paymentRepository.addCredits(
        externalPaymentId || '',
        payamentUpdate.userId,
        payamentUpdate.credits,
        quantity,
      );
      console.log(creditosUpdate);
    }

    if (status === 'rejected') {
      await this.paymentRepository.updateStatus(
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
