import { Pool } from 'pg';
import { LegacyReference, RowUpdate } from './migration.types';

export const MIGRATED_COLUMNS = [
  { table: 'CompanyInfo', column: 'logoUrl', idColumn: 'id' },
  { table: 'CompanyPublicData', column: 'logoUrl', idColumn: 'id' },
  { table: 'CompanyUser', column: 'avatar', idColumn: 'id' },
  { table: 'DriverFace', column: 'url', idColumn: 'id' },
  { table: 'DriverProfile', column: 'avatar', idColumn: 'id' },
  { table: 'StaffUser', column: 'avatar', idColumn: 'id' },
  { table: 'User', column: 'avatar', idColumn: 'id' },
  { table: 'VehicleDocument', column: 'fileUrl', idColumn: 'id' },
  { table: 'VehiclePhoto', column: 'url', idColumn: 'id' },
] as const;

interface QueryResultLike {
  rows?: Array<{ id: string; value: string }>;
  rowCount?: number | null;
}

export interface MigrationQueryClient {
  query(sql: string, values?: unknown[]): Promise<QueryResultLike>;
}

function allowedColumn(update: RowUpdate) {
  return MIGRATED_COLUMNS.find(
    allowed =>
      allowed.table === update.table &&
      allowed.column === update.column &&
      allowed.idColumn === update.idColumn,
  );
}

export async function loadLegacyReferences(
  client: MigrationQueryClient,
): Promise<LegacyReference[]> {
  const references: LegacyReference[] = [];
  for (const allowed of MIGRATED_COLUMNS) {
    const result = await client.query(
      `SELECT "${allowed.idColumn}"::text AS id, "${allowed.column}" AS value\n` +
        `FROM "${allowed.table}"\n` +
        `WHERE "${allowed.column}" IS NOT NULL\n` +
        `  AND btrim("${allowed.column}") <> ''\n` +
        `ORDER BY "${allowed.idColumn}"::text`,
    );
    for (const row of result.rows ?? []) {
      references.push({ ...allowed, id: row.id, value: row.value });
    }
  }
  return references;
}

export async function applyRowUpdates(
  client: MigrationQueryClient,
  updates: RowUpdate[],
): Promise<void> {
  for (const update of updates) {
    if (!allowedColumn(update)) {
      throw new Error(
        `Columna de migración no permitida: ${update.table}.${update.column}`,
      );
    }
  }

  await client.query('BEGIN');
  try {
    for (const update of updates) {
      const allowed = allowedColumn(update)!;
      const result = await client.query(
        `UPDATE "${allowed.table}"\n` +
          `SET "${allowed.column}" = $1\n` +
          `WHERE "${allowed.idColumn}"::text = $2\n` +
          `  AND "${allowed.column}" = $3`,
        [update.locator, update.id, update.value],
      );
      if (result.rowCount !== 1) {
        throw new Error(
          `La actualización debe afectar exactamente una fila: ${update.table}.${update.column} id=${update.id}`,
        );
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

export class MigrationDatabase {
  constructor(private readonly databaseUrl: string) {}

  async loadLegacyReferences(): Promise<LegacyReference[]> {
    return this.withClient(client => loadLegacyReferences(client));
  }

  async applyRowUpdates(updates: RowUpdate[]): Promise<void> {
    await this.withClient(client => applyRowUpdates(client, updates));
  }

  private async withClient<T>(
    operation: (client: MigrationQueryClient) => Promise<T>,
  ): Promise<T> {
    const pool = new Pool({ connectionString: this.databaseUrl });
    const client = await pool.connect();
    try {
      return await operation(client as unknown as MigrationQueryClient);
    } finally {
      client.release();
      await pool.end();
    }
  }
}
