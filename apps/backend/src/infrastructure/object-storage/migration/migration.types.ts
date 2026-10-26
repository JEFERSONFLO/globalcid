import { StorageVisibility } from '../object-storage.types';

export interface LegacyReference {
  table: string;
  column: string;
  idColumn: string;
  id: string;
  value: string;
}

export interface MigrationFile {
  localPath: string;
  relativePath: string;
  key: string;
  bucket: 'globalcid-public' | 'globalcid-private';
  visibility: StorageVisibility;
  size: number;
  sha256: string;
}

export interface RowUpdate extends LegacyReference {
  localPath: string;
  locator: string;
}

export interface MigrationInventory {
  files: MigrationFile[];
  rowUpdates: RowUpdate[];
  unreferencedFiles: MigrationFile[];
  externalReferences: LegacyReference[];
  invalidReferences: LegacyReference[];
  errors: string[];
}
