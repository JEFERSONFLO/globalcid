import {
  applyRowUpdates,
  loadLegacyReferences,
  MIGRATED_COLUMNS,
} from './database';
import { RowUpdate } from './migration.types';

describe('migration database boundary', () => {
  it('loads values only from the storage-column allowlist', async () => {
    const client = {
      query: jest.fn().mockResolvedValue({
        rows: [{ id: 'row-1', value: 'https://example.test/uploads/a.png' }],
      }),
    };

    const references = await loadLegacyReferences(client as any);

    expect(client.query).toHaveBeenCalledTimes(MIGRATED_COLUMNS.length);
    expect(references).toHaveLength(MIGRATED_COLUMNS.length);
    for (const allowed of MIGRATED_COLUMNS) {
      expect(client.query).toHaveBeenCalledWith(
        expect.stringContaining(`FROM "${allowed.table}"`),
      );
    }
    expect(references[0]).toEqual({
      ...MIGRATED_COLUMNS[0],
      id: 'row-1',
      value: 'https://example.test/uploads/a.png',
    });
  });

  it('updates by id and old value in one transaction', async () => {
    const client = {
      query: jest
        .fn()
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ rowCount: 1 })
        .mockResolvedValueOnce({}),
    };
    const update: RowUpdate = {
      table: 'User',
      column: 'avatar',
      idColumn: 'id',
      id: 'user-1',
      value: 'https://example.test/uploads/avatar.png',
      localPath: 'C:/uploads/avatar.png',
      locator: 's3://globalcid-public/avatar.png',
    };

    await applyRowUpdates(client as any, [update]);

    expect(client.query.mock.calls).toEqual([
      ['BEGIN'],
      [
        expect.stringContaining(
          'UPDATE "User"\nSET "avatar" = $1\nWHERE "id"::text = $2\n  AND "avatar" = $3',
        ),
        [update.locator, update.id, update.value],
      ],
      ['COMMIT'],
    ]);
  });

  it.each([0, 2])(
    'rolls back when an update affects %s rows',
    async rowCount => {
      const client = {
        query: jest
          .fn()
          .mockResolvedValueOnce({})
          .mockResolvedValueOnce({ rowCount })
          .mockResolvedValueOnce({}),
      };
      const update: RowUpdate = {
        table: 'User',
        column: 'avatar',
        idColumn: 'id',
        id: 'user-1',
        value: 'old',
        localPath: 'C:/uploads/avatar.png',
        locator: 's3://globalcid-public/avatar.png',
      };

      await expect(applyRowUpdates(client as any, [update])).rejects.toThrow(
        'exactamente una fila',
      );
      expect(client.query).toHaveBeenLastCalledWith('ROLLBACK');
    },
  );

  it('rejects columns outside the allowlist before beginning', async () => {
    const client = { query: jest.fn() };
    const update = {
      table: 'User',
      column: 'password',
      idColumn: 'id',
      id: 'user-1',
      value: 'old',
      localPath: 'C:/uploads/avatar.png',
      locator: 's3://globalcid-public/avatar.png',
    } as RowUpdate;

    await expect(applyRowUpdates(client as any, [update])).rejects.toThrow(
      'no permitida',
    );
    expect(client.query).not.toHaveBeenCalled();
  });
});
