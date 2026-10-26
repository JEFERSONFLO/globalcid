import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  buildMigrationInventory,
  classifyRelativePath,
  legacyUrlToRelativePath,
} from './inventory';
import { LegacyReference } from './migration.types';

describe('migration inventory', () => {
  const temporaryRoots: string[] = [];

  const createRoot = (...relativePaths: string[]): string => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'minio-inventory-'));
    temporaryRoots.push(root);
    for (const relativePath of relativePaths) {
      const filePath = path.join(root, ...relativePath.split('/'));
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, relativePath);
    }
    return root;
  };

  const reference = (id: string, value: string): LegacyReference => ({
    table: 'User',
    column: 'avatar',
    idColumn: 'id',
    id,
    value,
  });

  afterEach(() => {
    for (const root of temporaryRoots.splice(0)) {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('maps current and historical upload URL shapes to existing files', () => {
    const existing = new Set([
      'Files/account/avatar.png',
      'local/Files/default/default.png',
      'Files/historical/Driver/Avatar/avatar.png',
    ]);

    expect(
      legacyUrlToRelativePath(
        'https://globalcid.vynacode.com//uploads//Files/account/avatar.png',
        existing,
      ),
    ).toBe('Files/account/avatar.png');
    expect(
      legacyUrlToRelativePath(
        'https://globalcid.vynacode.com/uploads/local/Files/default/default.png',
        existing,
      ),
    ).toBe('local/Files/default/default.png');
    expect(
      legacyUrlToRelativePath(
        'https://globalcid.vynacode.com/uploads/local/Files/historical/Driver/Avatar/avatar.png',
        existing,
      ),
    ).toBe('Files/historical/Driver/Avatar/avatar.png');
  });

  it('classifies faces and vehicle documents as private', () => {
    expect(
      classifyRelativePath('Files/user/Driver/DriverFace/front.png'),
    ).toBe('private');
    expect(
      classifyRelativePath('Files/user/Driver/Vehicles/Documents/soat.png'),
    ).toBe('private');
    expect(
      classifyRelativePath('Files/user/Driver/Vehicles/Photos/car.png'),
    ).toBe('public');
  });

  it('enumerates every file once while retaining one update per row', async () => {
    const root = createRoot(
      'local/Files/default/default.png',
      'Files/company/logo.png',
      'Files/user/Driver/DriverFace/front.png',
      'Files/orphan.png',
    );
    const sharedUrl =
      'https://globalcid.vynacode.com/uploads/local/Files/default/default.png';
    const inventory = await buildMigrationInventory(root, [
      reference('1', sharedUrl),
      reference('2', sharedUrl),
      reference('3', sharedUrl),
    ]);

    expect(inventory.files).toHaveLength(4);
    expect(inventory.rowUpdates).toHaveLength(3);
    expect(
      new Set(inventory.rowUpdates.map(row => row.localPath)).size,
    ).toBe(1);
    expect(inventory.unreferencedFiles).toHaveLength(3);
    expect(inventory.externalReferences).toHaveLength(0);
    expect(inventory.invalidReferences).toEqual([]);
    expect(inventory.errors).toEqual([]);
  });

  it('separates external, invalid, and missing local references', async () => {
    const root = createRoot('Files/user/avatar.png');
    const inventory = await buildMigrationInventory(root, [
      reference('external', 'https://lh3.googleusercontent.com/avatar.png'),
      reference('invalid', 'AAAAA'),
      reference(
        'missing',
        'https://globalcid.vynacode.com/uploads/Files/user/missing.png',
      ),
    ]);

    expect(inventory.externalReferences.map(item => item.id)).toEqual([
      'external',
    ]);
    expect(inventory.invalidReferences.map(item => item.id)).toEqual([
      'invalid',
    ]);
    expect(inventory.errors).toHaveLength(1);
    expect(inventory.errors[0]).toContain('missing.png');
    expect(inventory.rowUpdates).toEqual([]);
  });
});
