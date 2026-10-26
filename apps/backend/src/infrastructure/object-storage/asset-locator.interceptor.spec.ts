import { lastValueFrom, of } from 'rxjs';
import { AssetLocatorInterceptor } from './asset-locator.interceptor';

describe('AssetLocatorInterceptor', () => {
  function createSubject() {
    const storage = {
      resolveLocator: jest.fn(async (value: string) => `resolved:${value}`),
    };
    return {
      storage,
      interceptor: new AssetLocatorInterceptor(storage as any),
    };
  }

  it('resolves nested locators once and preserves response shape', async () => {
    const { interceptor, storage } = createSubject();
    const locator = 's3://globalcid-public/Files/a.png';
    const payload = {
      avatar: locator,
      nested: [locator, { document: 's3://globalcid-private/Files/doc.png' }],
    };

    await expect(interceptor.transformPayload(payload)).resolves.toEqual({
      avatar: `resolved:${locator}`,
      nested: [
        `resolved:${locator}`,
        {
          document:
            'resolved:s3://globalcid-private/Files/doc.png',
        },
      ],
    });
    expect(storage.resolveLocator).toHaveBeenCalledTimes(2);
  });

  it('preserves external URLs, invalid ordinary values, dates and buffers', async () => {
    const { interceptor, storage } = createSubject();
    const date = new Date('2026-09-20T00:00:00.000Z');
    const buffer = Buffer.from('binary');
    const payload = {
      google: 'https://lh3.googleusercontent.com/avatar',
      invalid: 'AAAAA',
      date,
      buffer,
      empty: null,
    };

    const result = (await interceptor.transformPayload(payload)) as any;

    expect(result).toEqual(payload);
    expect(result.date).toBe(date);
    expect(result.buffer).toBe(buffer);
    expect(storage.resolveLocator).not.toHaveBeenCalled();
  });

  it('propagates malformed locator failures instead of leaking the locator', async () => {
    const { interceptor, storage } = createSubject();
    storage.resolveLocator.mockRejectedValueOnce(
      new Error('Localizador S3 inválido'),
    );

    await expect(
      interceptor.transformPayload({ avatar: 's3://malformed' }),
    ).rejects.toThrow('Localizador S3 inválido');
  });

  it('transforms observable responses through the Nest interceptor contract', async () => {
    const { interceptor } = createSubject();
    const next = {
      handle: () => of({ avatar: 's3://globalcid-public/Files/a.png' }),
    };

    await expect(
      lastValueFrom(interceptor.intercept({} as any, next)),
    ).resolves.toEqual({
      avatar: 'resolved:s3://globalcid-public/Files/a.png',
    });
  });
});
