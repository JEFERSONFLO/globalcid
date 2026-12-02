import { UnauthorizedException } from '@nestjs/common';
import { createHmac } from 'crypto';

const gatewayDb = {
  paymentGatewayConfig: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
  },
};
jest.mock('src/lib/prisma', () => ({ prisma: gatewayDb }));
jest.mock('src/utils/crypto.util', () => ({ decryptText: (value: string) => value }));

import { validateMercadoPagoWebhookSignature } from './Payment.Independent.use-case';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';

describe('Firma de webhook de Mercado Pago', () => {
  const secret = 'test-secret';
  const dataId = '123456';
  const requestId = 'request-1';
  const timestamp = '1704908010';
  const manifest = `id:${dataId};request-id:${requestId};ts:${timestamp};`;
  const signature = createHmac('sha256', secret).update(manifest).digest('hex');

  it('acepta una firma HMAC válida', () => {
    expect(() =>
      validateMercadoPagoWebhookSignature({
        xSignature: `ts=${timestamp},v1=${signature}`,
        xRequestId: requestId,
        dataId,
        secret,
      }),
    ).not.toThrow();
  });

  it('rechaza firmas ausentes o falsificadas', () => {
    expect(() =>
      validateMercadoPagoWebhookSignature({
        xSignature: `ts=${timestamp},v1=${'0'.repeat(64)}`,
        xRequestId: requestId,
        dataId,
        secret,
      }),
    ).toThrow(UnauthorizedException);
    expect(() =>
      validateMercadoPagoWebhookSignature({
        xRequestId: requestId,
        dataId,
        secret,
      }),
    ).toThrow(UnauthorizedException);
  });
});

describe('Selección de credenciales ONE_TIME', () => {
  const repository = new PrismaMercadoPagoRepository();
  const credentials = {
    companyId: 7,
    mpAccessTokenProd: null,
    mpClientIdProd: null,
    mpClientSecretProd: null,
    mpPublicKeyProd: null,
    mpAccessTokenSandbox: null,
    mpClientIdSandbox: null,
    mpClientSecretSandbox: null,
    mpPublicKeySandbox: null,
    useSandbox: true,
  };

  beforeEach(() => jest.clearAllMocks());

  it('devuelve la única configuración y conserva su propietario', async () => {
    gatewayDb.paymentGatewayConfig.findMany.mockResolvedValue([credentials]);
    await expect(
      repository.getPaymentGateway('ONE_TIME', { requireUnique: true }),
    ).resolves.toEqual(expect.objectContaining({ companyId: 7, useSandbox: true }));
  });

  it('falla de forma cerrada si hay configuraciones ambiguas', async () => {
    gatewayDb.paymentGatewayConfig.findMany.mockResolvedValue([
      credentials,
      { ...credentials, companyId: 8 },
    ]);
    await expect(
      repository.getPaymentGateway('ONE_TIME', { requireUnique: true }),
    ).rejects.toThrow('Existe más de una configuración');
  });
});
