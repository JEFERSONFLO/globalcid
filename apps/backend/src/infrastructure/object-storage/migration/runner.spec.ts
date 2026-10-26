import { MigrationFile, MigrationInventory, RowUpdate } from './migration.types';
import { MigrationRunner } from './runner';

describe('MigrationRunner', () => {
  const makeFile = (index: number): MigrationFile => ({
    localPath: __filename,
    relativePath: `Files/file-${index}.png`,
    key: `Files/file-${index}.png`,
    bucket: 'globalcid-public',
    visibility: 'public',
    size: 100 + index,
    sha256: `hash-${index}`,
  });

  const makeInventory = (fileCount = 39): MigrationInventory => {
    const files = Array.from({ length: fileCount }, (_, index) => makeFile(index));
    const rowUpdates: RowUpdate[] = Array.from({ length: 42 }, (_, index) => ({
      table: 'User',
      column: 'avatar',
      idColumn: 'id',
      id: `row-${index}`,
      value: `https://example.test/uploads/file-${index % 36}.png`,
      localPath: files[index % Math.min(36, files.length)].localPath + `-${index % 36}`,
      locator: `s3://globalcid-public/Files/file-${index % 36}.png`,
    }));
    return {
      files,
      rowUpdates,
      unreferencedFiles: files.slice(36),
      externalReferences: [],
      invalidReferences: [],
      errors: [],
    };
  };

  const createSubject = (inventory = makeInventory()) => {
    const backup = { create: jest.fn().mockResolvedValue('backup.dump') };
    const storage = {
      putObject: jest.fn(async ({ key }) => `s3://globalcid-public/${key}`),
      verifyObject: jest.fn().mockResolvedValue(undefined),
    };
    const database = {
      applyRowUpdates: jest.fn().mockResolvedValue(undefined),
    };
    const manifests = {
      write: jest.fn().mockResolvedValue('manifest.json'),
    };
    const runner = new MigrationRunner({
      inventory: { build: jest.fn().mockResolvedValue(inventory) },
      backup,
      storage,
      database,
      manifests,
    });
    return { runner, backup, storage, database, manifests };
  };

  it('dry-run never backs up, uploads, or updates', async () => {
    const { runner, backup, storage, database } = createSubject();

    const result = await runner.run('dry-run');

    expect(result.counts).toEqual({
      files: 39,
      rows: 42,
      referencedFiles: 36,
      unreferencedFiles: 3,
      externalReferences: 0,
      invalidReferences: 0,
      errors: 0,
    });
    expect(backup.create).not.toHaveBeenCalled();
    expect(storage.putObject).not.toHaveBeenCalled();
    expect(database.applyRowUpdates).not.toHaveBeenCalled();
  });

  it('does not open a transaction when object verification fails', async () => {
    const inventory = makeInventory(1);
    inventory.rowUpdates = inventory.rowUpdates.slice(0, 1);
    inventory.unreferencedFiles = [];
    const { runner, storage, database } = createSubject(inventory);
    storage.verifyObject.mockRejectedValue(new Error('checksum mismatch'));

    await expect(runner.run('apply')).rejects.toThrow('checksum mismatch');
    expect(database.applyRowUpdates).not.toHaveBeenCalled();
  });

  it('backs up, verifies every object, then applies all row updates', async () => {
    const inventory = makeInventory(2);
    inventory.rowUpdates = inventory.rowUpdates.slice(0, 2);
    inventory.unreferencedFiles = [];
    const { runner, backup, storage, database, manifests } =
      createSubject(inventory);

    await runner.run('apply');

    expect(backup.create).toHaveBeenCalledTimes(1);
    expect(storage.putObject).toHaveBeenCalledTimes(2);
    expect(storage.verifyObject).toHaveBeenCalledTimes(2);
    expect(database.applyRowUpdates).toHaveBeenCalledWith(
      inventory.rowUpdates,
    );
    expect(
      storage.verifyObject.mock.invocationCallOrder.at(-1),
    ).toBeLessThan(database.applyRowUpdates.mock.invocationCallOrder[0]);
    expect(manifests.write).toHaveBeenCalledWith(
      'applied',
      expect.objectContaining({ backupPath: 'backup.dump' }),
    );
  });
});
