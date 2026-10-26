import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { loadObjectStorageConfig } from './object-storage.config';
import {
  ObjectIntegrity,
  PutStorageObjectInput,
  StorageLocator,
} from './object-storage.types';

export function normalizeObjectKey(value: string): string {
  if (!value || /^[\\/]/.test(value) || value.includes('\\')) {
    throw new BadRequestException('Clave S3 inválida');
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    throw new BadRequestException('Clave S3 inválida');
  }

  const segments = decoded.split('/').filter(Boolean);
  if (
    segments.length === 0 ||
    segments.some(segment => segment === '.' || segment === '..')
  ) {
    throw new BadRequestException('Clave S3 inválida');
  }
  return segments.join('/');
}

export function parseStorageLocator(value: string): StorageLocator | null {
  if (!value.startsWith('s3://')) return null;
  const match = /^s3:\/\/([^/]+)\/(.+)$/.exec(value);
  if (!match) {
    throw new InternalServerErrorException('Localizador S3 inválido');
  }
  return { bucket: match[1], key: normalizeObjectKey(match[2]) };
}

@Injectable()
export class ObjectStorageService {
  private readonly settings;
  private readonly client: S3Client;

  constructor(config: ConfigService) {
    this.settings = loadObjectStorageConfig(config);
    this.client = new S3Client({
      endpoint: this.settings.endpoint,
      region: this.settings.region,
      forcePathStyle: this.settings.forcePathStyle,
      credentials: {
        accessKeyId: this.settings.accessKey,
        secretAccessKey: this.settings.secretKey,
      },
    });
  }

  async putObject(input: PutStorageObjectInput): Promise<string> {
    const key = normalizeObjectKey(input.key);
    const bucket =
      input.visibility === 'public'
        ? this.settings.publicBucket
        : this.settings.privateBucket;

    await this.client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: input.body,
        ContentType: input.contentType,
        Metadata: input.sha256 ? { sha256: input.sha256 } : undefined,
      }),
    );
    return `s3://${bucket}/${key}`;
  }

  async deleteLocator(locatorValue: string): Promise<void> {
    const locator = this.requireAllowedLocator(locatorValue);
    await this.client.send(
      new DeleteObjectCommand({ Bucket: locator.bucket, Key: locator.key }),
    );
  }

  async verifyObject(
    locatorValue: string,
    expected: ObjectIntegrity,
  ): Promise<void> {
    const locator = this.requireAllowedLocator(locatorValue);
    const result = await this.client.send(
      new HeadObjectCommand({ Bucket: locator.bucket, Key: locator.key }),
    );
    if (
      result.ContentLength !== expected.size ||
      result.Metadata?.sha256 !== expected.sha256
    ) {
      throw new InternalServerErrorException('Integridad S3 inválida');
    }
  }

  async resolveLocator(value: string): Promise<string> {
    const parsed = parseStorageLocator(value);
    if (!parsed) return value;
    const locator = this.requireAllowedLocator(value);

    if (locator.bucket === this.settings.publicBucket) {
      const encodedKey = locator.key
        .split('/')
        .map(segment => encodeURIComponent(segment))
        .join('/');
      return `${this.settings.publicUrl}/${encodeURIComponent(locator.bucket)}/${encodedKey}`;
    }

    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: locator.bucket, Key: locator.key }),
      { expiresIn: this.settings.signedUrlTtlSeconds },
    );
  }

  private requireAllowedLocator(value: string): StorageLocator {
    const locator = parseStorageLocator(value);
    if (!locator) {
      throw new BadRequestException('Localizador S3 requerido');
    }
    if (
      locator.bucket !== this.settings.publicBucket &&
      locator.bucket !== this.settings.privateBucket
    ) {
      throw new InternalServerErrorException('Bucket S3 no permitido');
    }
    return locator;
  }
}
