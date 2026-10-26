import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ObjectStorageConfig {
  endpoint: string;
  region: string;
  accessKey: string;
  secretKey: string;
  publicBucket: string;
  privateBucket: string;
  publicUrl: string;
  forcePathStyle: boolean;
  signedUrlTtlSeconds: number;
}

function required(config: ConfigService, key: string): string {
  const value = config.get<string>(key);
  if (!value?.trim()) {
    throw new InternalServerErrorException(`Configuración S3 incompleta: ${key}`);
  }
  return value.trim();
}

export function loadObjectStorageConfig(
  config: ConfigService,
): ObjectStorageConfig {
  const ttlValue = required(config, 'S3_SIGNED_URL_TTL_SECONDS');
  const signedUrlTtlSeconds = Number(ttlValue);
  if (!Number.isInteger(signedUrlTtlSeconds) || signedUrlTtlSeconds <= 0) {
    throw new InternalServerErrorException(
      'S3_SIGNED_URL_TTL_SECONDS debe ser un entero positivo',
    );
  }

  return {
    endpoint: required(config, 'S3_ENDPOINT').replace(/\/+$/, ''),
    region: required(config, 'S3_REGION'),
    accessKey: required(config, 'S3_ACCESS_KEY'),
    secretKey: required(config, 'S3_SECRET_KEY'),
    publicBucket: required(config, 'S3_PUBLIC_BUCKET'),
    privateBucket: required(config, 'S3_PRIVATE_BUCKET'),
    publicUrl: required(config, 'S3_PUBLIC_URL').replace(/\/+$/, ''),
    forcePathStyle: required(config, 'S3_FORCE_PATH_STYLE') === 'true',
    signedUrlTtlSeconds,
  };
}
