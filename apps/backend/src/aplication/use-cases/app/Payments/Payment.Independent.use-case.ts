import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import MercadoPagoConfig, { Payment, Preference } from 'mercadopago';
import {
  CreateIndependentPreferenceDto,
  IndependentReservationDto,
} from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { PrismaPaymentIndependentRepository } from 'src/infrastructure/persistence/prisma/app/payments/payment.independent.repository';
import { IndependentUseCase } from '../../panelbus/CompanyTenant/independent/independent.use-case';

interface IndependentWebhookInput {
  body: {
    id?: string | number;
    type?: string;
    action?: string;
    data?: { id?: string | number };
  };
  dataId?: string;
  xSignature?: string;
  xRequestId?: string;
}

export function validateMercadoPagoWebhookSignature(input: {
  xSignature?: string;
  xRequestId?: string;
  dataId?: string;
  secret?: string;
}) {
  if (!input.xSignature || !input.xRequestId || !input.dataId || !input.secret) {
    throw new UnauthorizedException('Firma de webhook incompleta.');
  }
  const parts = new Map(
    input.xSignature.split(',').map(part => {
      const [key, ...value] = part.trim().split('=');
      return [key, value.join('=')];
    }),
  );
  const timestamp = parts.get('ts');
  const receivedHash = parts.get('v1');
  if (!timestamp || !receivedHash || !/^[a-fA-F0-9]{64}$/.test(receivedHash)) {
    throw new UnauthorizedException('Firma de webhook inválida.');
  }
  const manifest = `id:${input.dataId};request-id:${input.xRequestId};ts:${timestamp};`;
  const expectedHash = createHmac('sha256', input.secret).update(manifest).digest('hex');
  const expected = Buffer.from(expectedHash, 'hex');
  const received = Buffer.from(receivedHash, 'hex');
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    throw new UnauthorizedException('Firma de webhook inválida.');
  }
}

@Injectable()
export class PaymentsIndependentUseCase {
  constructor(
    private readonly PaymentIndependentRepository: PrismaPaymentIndependentRepository,
    private readonly prismaMercadoPagoRepository: PrismaMercadoPagoRepository,
    private readonly configService: ConfigService,
    private readonly independentUseCase: IndependentUseCase,
  ) {}
  async createPreference(
    userId: string,
    data: CreateIndependentPreferenceDto,
    idempotencyKey?: string,
  ) {
    let reservationId = data.reservationId;
    if (!reservationId) {
      const reservation = await this.independentUseCase.reservationcompanyIndependent(
        userId,
        data as IndependentReservationDto,
        idempotencyKey,
      );
      reservationId = reservation.id;
    }

    const prepared = await this.PaymentIndependentRepository.preparePayment(userId, reservationId);
    if (prepared.payment.checkoutUrl && prepared.payment.preferenceId) {
      return {
        id: prepared.payment.preferenceId,
        init_point: prepared.payment.checkoutUrl,
        reservationId,
        expiresAt: prepared.expiresAt,
      };
    }

    const gateway = await this.getGateway();
    const returnUrls = this.getReturnUrls(reservationId);
    const client = new Preference(
      new MercadoPagoConfig({
        accessToken: gateway.accessToken,
      }),
    );
    const response = await client.create({
      body: {
        items: [
          {
            id: reservationId,
            title: 'Reserva programada',
            description: 'Reserva de transporte independiente',
            quantity: 1,
            category_id: 'transport',
            unit_price: Number(prepared.payment.amount),
            currency_id: prepared.payment.currency,
          },
        ],
        payment_methods: { excluded_payment_methods: [], installments: 1 },
        back_urls: returnUrls,
        external_reference: prepared.payment.id,
        expires: true,
        expiration_date_to: prepared.expiresAt.toISOString(),
      },
      requestOptions: { idempotencyKey: prepared.payment.id },
    });
    if (!response.id || !response.init_point) {
      throw new ServiceUnavailableException('Mercado Pago no devolvió una preferencia utilizable.');
    }
    await this.PaymentIndependentRepository.attachPreference(
      prepared.payment.id,
      response.id,
      response.init_point,
    );
    return {
      ...response,
      reservationId,
      expiresAt: prepared.expiresAt,
    };
  }

  async handleWebhook(input: IndependentWebhookInput) {
    const gateway = await this.getGateway();
    const secretName = gateway.useSandbox
      ? 'MP_ONE_TIME_WEBHOOK_SECRET_SANDBOX'
      : 'MP_ONE_TIME_WEBHOOK_SECRET_PROD';
    validateMercadoPagoWebhookSignature({
      xSignature: input.xSignature,
      xRequestId: input.xRequestId,
      dataId: input.dataId,
      secret: this.configService.get<string>(secretName),
    });
    const bodyDataId = input.body.data?.id?.toString();
    if (!bodyDataId || bodyDataId !== input.dataId) {
      throw new BadRequestException('El recurso firmado no coincide con el payload.');
    }
    if (input.body.type !== 'payment') return { ignored: true };
    const rawNotificationId = input.body.id?.toString();
    if (!rawNotificationId) throw new BadRequestException('Notificación sin identificador.');
    const notificationId = `${gateway.useSandbox ? 'sandbox' : 'production'}:${rawNotificationId}`;

    const claimed = await this.PaymentIndependentRepository.beginWebhookEvent({
      notificationId,
      resourceId: bodyDataId,
      type: input.body.type,
      action: input.body.action,
    });
    if (!claimed) return { duplicate: true };

    try {
      const paymentClient = new Payment(
        new MercadoPagoConfig({
          accessToken: gateway.accessToken,
        }),
      );
      const payment = await paymentClient.get({ id: bodyDataId });
      if (!payment.id || payment.id.toString() !== bodyDataId) {
        throw new BadRequestException('Mercado Pago devolvió otro pago.');
      }
      if (
        !payment.external_reference ||
        !payment.status ||
        payment.transaction_amount === undefined ||
        !payment.currency_id
      ) {
        throw new BadRequestException('El pago verificado está incompleto.');
      }
      const collectorName = gateway.useSandbox
        ? 'MP_ONE_TIME_COLLECTOR_ID_SANDBOX'
        : 'MP_ONE_TIME_COLLECTOR_ID_PROD';
      const expectedCollectorId = this.configService.get<string>(collectorName);
      if (!expectedCollectorId) {
        throw new ServiceUnavailableException(
          'Falta el identificador del receptor de Mercado Pago para el entorno activo.',
        );
      }
      return await this.PaymentIndependentRepository.processVerifiedPayment(notificationId, {
        providerPaymentId: payment.id.toString(),
        internalPaymentId: payment.external_reference,
        status: payment.status,
        statusDetail: payment.status_detail,
        amount: Number(payment.transaction_amount),
        currency: payment.currency_id,
        collectorId: payment.collector_id?.toString(),
        expectedCollectorId,
        liveMode: payment.live_mode,
        expectedLiveMode: !gateway.useSandbox,
        providerUpdatedAt: payment.date_last_updated ? new Date(payment.date_last_updated) : null,
      });
    } catch (error) {
      await this.PaymentIndependentRepository.failWebhookEvent(notificationId, error);
      throw error;
    }
  }

  private async getGateway() {
    const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway('ONE_TIME', {
      requireUnique: true,
    });
    if (!credentials) {
      throw new ServiceUnavailableException('La pasarela de pago único no está configurada.');
    }
    const accessToken = credentials.useSandbox
      ? credentials.mpAccessTokenSandbox
      : credentials.mpAccessTokenProd;
    if (!accessToken) {
      throw new ServiceUnavailableException('Falta el token del entorno activo de Mercado Pago.');
    }
    return { accessToken, useSandbox: credentials.useSandbox };
  }

  private getReturnUrls(reservationId: string) {
    const appendReservation = (value?: string) => {
      if (!value) {
        throw new ServiceUnavailableException('Faltan las URLs de retorno del pago independiente.');
      }
      const separator = value.includes('?') ? '&' : '?';
      return `${value}${separator}idReservation=${encodeURIComponent(reservationId)}`;
    };
    return {
      success: appendReservation(this.configService.get<string>('INDEPENDENT_PAYMENT_SUCCESS_URL')),
      failure: appendReservation(this.configService.get<string>('INDEPENDENT_PAYMENT_FAILURE_URL')),
      pending: appendReservation(this.configService.get<string>('INDEPENDENT_PAYMENT_PENDING_URL')),
    };
  }
}
