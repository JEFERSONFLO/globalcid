import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  normalizeObjectKey,
  ObjectStorageService,
  parseStorageLocator,
} from './object-storage.service';

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(),
}));

describe('ObjectStorageService', () => {
  const configuration = {
    S3_ENDPOINT: 'http://localhost:9000',
    S3_REGION: 'us-east-1',
    S3_ACCESS_KEY: 'minioadmin',
    S3_SECRET_KEY: 'minioadmin',
    S3_PUBLIC_BUCKET: 'globalcid-public',
    S3_PRIVATE_BUCKET: 'globalcid-private',
    S3_PUBLIC_URL: 'http://localhost:9000',
    S3_FORCE_PATH_STYLE: 'true',
    S3_SIGNED_URL_TTL_SECONDS: '900',
  };

  function createService() {
    const service = new ObjectStorageService(new ConfigService(configuration));
    const send = jest.spyOn((service as any).client, 'send');
    return { service, send };
  }

  afterEach(() => jest.clearAllMocks());

  it.each([
    '../secret.png',
    '/absolute.png',
    'Files\\avatar.png',
    'Files/%2e%2e/secret.png',
    'Files/%zz/avatar.png',
  ])('rejects unsafe key %s', key => {
    expect(() => normalizeObjectKey(key)).toThrow('Clave S3 inválida');
  });

  it('normalizes repeated separators without changing safe segments', () => {
    expect(normalizeObjectKey('Files//User/avatar image.png')).toBe(
      'Files/User/avatar image.png',
    );
  });

  it('parses a valid storage locator', () => {
    expect(
      parseStorageLocator('s3://globalcid-public/Files/avatar.png'),
    ).toEqual({
      bucket: 'globalcid-public',
      key: 'Files/avatar.png',
    });
  });

  it('returns null for an external URL', () => {
    expect(parseStorageLocator('https://google.test/avatar.png')).toBeNull();
  });

  it('uploads to the visibility bucket and returns a stable locator', async () => {
    const { service, send } = createService();
    send.mockResolvedValueOnce({} as never);

    await expect(
      service.putObject({
        body: Buffer.from('image'),
        key: 'Files/avatar.png',
        contentType: 'image/png',
        visibility: 'public',
        sha256: 'abc123',
      }),
    ).resolves.toBe('s3://globalcid-public/Files/avatar.png');

    expect(send.mock.calls[0][0]).toBeInstanceOf(PutObjectCommand);
    expect((send.mock.calls[0][0] as PutObjectCommand).input).toEqual(
      expect.objectContaining({
        Bucket: 'globalcid-public',
        Key: 'Files/avatar.png',
        ContentType: 'image/png',
        Metadata: { sha256: 'abc123' },
      }),
    );
  });

  it('builds an encoded permanent public URL', async () => {
    const { service } = createService();

    await expect(
      service.resolveLocator(
        's3://globalcid-public/Files/User/avatar image.png',
      ),
    ).resolves.toBe(
      'http://localhost:9000/globalcid-public/Files/User/avatar%20image.png',
    );
  });

  it('returns external URLs and ordinary invalid values unchanged', async () => {
    const { service } = createService();

    await expect(
      service.resolveLocator('https://lh3.googleusercontent.com/avatar'),
    ).resolves.toBe('https://lh3.googleusercontent.com/avatar');
    await expect(service.resolveLocator('AAAAA')).resolves.toBe('AAAAA');
  });

  it('creates a private signed URL with the configured TTL', async () => {
    const { service } = createService();
    jest.mocked(getSignedUrl).mockResolvedValueOnce('http://signed.test/file');

    await expect(
      service.resolveLocator('s3://globalcid-private/Files/private.png'),
    ).resolves.toBe('http://signed.test/file');

    expect(getSignedUrl).toHaveBeenCalledWith(
      (service as any).client,
      expect.anything(),
      { expiresIn: 900 },
    );
  });

  it('rejects a locator for an unconfigured bucket', async () => {
    const { service } = createService();

    await expect(
      service.resolveLocator('s3://other/private.png'),
    ).rejects.toThrow('Bucket S3 no permitido');
  });

  it('verifies both object size and checksum metadata', async () => {
    const { service, send } = createService();
    send.mockResolvedValueOnce({
      ContentLength: 5,
      Metadata: { sha256: 'abc123' },
    } as never);

    await expect(
      service.verifyObject('s3://globalcid-private/Files/private.png', {
        size: 5,
        sha256: 'abc123',
      }),
    ).resolves.toBeUndefined();
    expect(send.mock.calls[0][0]).toBeInstanceOf(HeadObjectCommand);
  });

  it('rejects an object with mismatched checksum metadata', async () => {
    const { service, send } = createService();
    send.mockResolvedValueOnce({
      ContentLength: 5,
      Metadata: { sha256: 'different' },
    } as never);

    await expect(
      service.verifyObject('s3://globalcid-private/Files/private.png', {
        size: 5,
        sha256: 'abc123',
      }),
    ).rejects.toThrow('Integridad S3 inválida');
  });

  it('deletes the exact bucket and key from a locator', async () => {
    const { service, send } = createService();
    send.mockResolvedValueOnce({} as never);

    await service.deleteLocator(
      's3://globalcid-public/Files/User/avatar.png',
    );

    expect(send.mock.calls[0][0]).toBeInstanceOf(DeleteObjectCommand);
    expect((send.mock.calls[0][0] as DeleteObjectCommand).input).toEqual({
      Bucket: 'globalcid-public',
      Key: 'Files/User/avatar.png',
    });
  });
});
