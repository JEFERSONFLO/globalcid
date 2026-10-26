import { Readable } from 'stream';

export type StorageVisibility = 'public' | 'private';

export interface StorageLocator {
  bucket: string;
  key: string;
}

export interface PutStorageObjectInput {
  body: Readable | Buffer;
  key: string;
  contentType: string;
  visibility: StorageVisibility;
  sha256?: string;
}

export interface ObjectIntegrity {
  size: number;
  sha256: string;
}
