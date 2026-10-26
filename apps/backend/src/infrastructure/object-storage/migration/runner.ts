import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { finished } from 'stream/promises';
import { PutStorageObjectInput } from '../object-storage.types';
import { MigrationInventory, RowUpdate } from './migration.types';

export type MigrationMode = 'dry-run' | 'apply';
export type ManifestStatus = 'dry-run' | 'applied';

export interface MigrationCounts {
  files: number;
  rows: number;
  referencedFiles: number;
  unreferencedFiles: number;
  externalReferences: number;
  invalidReferences: number;
  errors: number;
}

interface RunnerDependencies {
  inventory: { build(): Promise<MigrationInventory> };
  backup: { create(): Promise<string> };
  storage: {
    putObject(input: PutStorageObjectInput): Promise<string>;
    verifyObject(
      locator: string,
      expected: { size: number; sha256: string },
    ): Promise<void>;
  };
  database: { applyRowUpdates(updates: RowUpdate[]): Promise<void> };
  manifests: {
    write(status: ManifestStatus, payload: unknown): Promise<string>;
  };
}

export interface MigrationResult {
  counts: MigrationCounts;
  manifestPath: string;
  backupPath?: string;
}

function contentTypeFor(key: string): string {
  switch (path.extname(key).toLowerCase()) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.heic':
      return 'image/heic';
    case '.heif':
      return 'image/heif';
    case '.apk':
      return 'application/vnd.android.package-archive';
    default:
      return 'application/octet-stream';
  }
}

function countInventory(inventory: MigrationInventory): MigrationCounts {
  return {
    files: inventory.files.length,
    rows: inventory.rowUpdates.length,
    referencedFiles: new Set(
      inventory.rowUpdates.map(update => update.localPath),
    ).size,
    unreferencedFiles: inventory.unreferencedFiles.length,
    externalReferences: inventory.externalReferences.length,
    invalidReferences: inventory.invalidReferences.length,
    errors: inventory.errors.length,
  };
}

async function mapWithConcurrency<T>(
  values: T[],
  concurrency: number,
  operation: (value: T) => Promise<void>,
): Promise<void> {
  let nextIndex = 0;
  async function worker(): Promise<void> {
    while (nextIndex < values.length) {
      const value = values[nextIndex++];
      await operation(value);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, values.length) }, () => worker()),
  );
}

function manifestPayload(
  status: ManifestStatus,
  inventory: MigrationInventory,
  counts: MigrationCounts,
  backupPath?: string,
) {
  const filesByLocalPath = new Map(
    inventory.files.map(file => [file.localPath, file]),
  );
  return {
    status,
    createdAt: new Date().toISOString(),
    backupPath,
    counts,
    files: inventory.files.map(file => ({
      relativePath: file.relativePath,
      bucket: file.bucket,
      key: file.key,
      size: file.size,
      sha256: file.sha256,
      status: status === 'applied' ? 'verified' : 'planned',
    })),
    rowUpdates: inventory.rowUpdates.map(update => {
      const file = filesByLocalPath.get(update.localPath);
      return {
        table: update.table,
        column: update.column,
        idColumn: update.idColumn,
        id: update.id,
        oldValue: update.value,
        locator: update.locator,
        relativePath: file?.relativePath,
        bucket: file?.bucket,
        key: file?.key,
        size: file?.size,
        sha256: file?.sha256,
        status: status === 'applied' ? 'applied' : 'planned',
      };
    }),
    externalReferences: inventory.externalReferences,
    invalidReferences: inventory.invalidReferences,
    errors: inventory.errors,
  };
}

export class MigrationRunner {
  constructor(private readonly dependencies: RunnerDependencies) {}

  async run(mode: MigrationMode): Promise<MigrationResult> {
    const inventory = await this.dependencies.inventory.build();
    const counts = countInventory(inventory);

    if (mode === 'dry-run') {
      const manifestPath = await this.dependencies.manifests.write(
        'dry-run',
        manifestPayload('dry-run', inventory, counts),
      );
      return { counts, manifestPath };
    }

    if (inventory.errors.length > 0) {
      throw new Error(
        `La migración tiene ${inventory.errors.length} error(es) de inventario`,
      );
    }

    const backupPath = await this.dependencies.backup.create();
    await mapWithConcurrency(inventory.files, 4, async file => {
      const locator = await this.dependencies.storage.putObject({
        body: await fs.promises.readFile(file.localPath),
        key: file.key,
        contentType: contentTypeFor(file.key),
        visibility: file.visibility,
        sha256: file.sha256,
      });
      const expectedLocator = `s3://${file.bucket}/${file.key}`;
      if (locator !== expectedLocator) {
        throw new Error(
          `Localizador S3 inesperado: ${locator}; esperado: ${expectedLocator}`,
        );
      }
      await this.dependencies.storage.verifyObject(locator, {
        size: file.size,
        sha256: file.sha256,
      });
    });

    await this.dependencies.database.applyRowUpdates(inventory.rowUpdates);
    const manifestPath = await this.dependencies.manifests.write(
      'applied',
      manifestPayload('applied', inventory, counts, backupPath),
    );
    return { counts, manifestPath, backupPath };
  }
}

function timestamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

export class DockerDatabaseBackup {
  constructor(
    private readonly composePath: string,
    private readonly outputDirectory: string,
  ) {}

  async create(): Promise<string> {
    await fs.promises.mkdir(this.outputDirectory, { recursive: true });
    const outputPath = path.join(
      this.outputDirectory,
      `globalcid-pre-minio-${timestamp()}.dump`,
    );
    const output = fs.createWriteStream(outputPath, { flags: 'wx' });
    const child = spawn(
      'docker',
      [
        'compose',
        '-f',
        this.composePath,
        'exec',
        '-T',
        'postgres',
        'pg_dump',
        '--username',
        'postgres',
        '--dbname',
        'globalcid',
        '--format=custom',
        '--no-owner',
        '--no-privileges',
      ],
      { shell: false, windowsHide: true },
    );
    child.stdout.pipe(output);
    let diagnostics = '';
    child.stderr.on('data', chunk => {
      if (diagnostics.length < 16_384) {
        diagnostics += String(chunk).slice(0, 16_384 - diagnostics.length);
      }
    });

    try {
      await Promise.all([
        finished(output),
        new Promise<void>((resolve, reject) => {
          child.once('error', reject);
          child.once('close', code => {
            if (code === 0) resolve();
            else
              reject(
                new Error(
                  `pg_dump terminó con código ${code}: ${diagnostics.trim()}`,
                ),
              );
          });
        }),
      ]);
      return outputPath;
    } catch (error) {
      output.destroy();
      await fs.promises.rm(outputPath, { force: true }).catch(() => undefined);
      throw error;
    }
  }
}

export class AtomicMigrationManifestWriter {
  constructor(private readonly outputDirectory: string) {}

  async write(status: ManifestStatus, payload: unknown): Promise<string> {
    await fs.promises.mkdir(this.outputDirectory, { recursive: true });
    const outputPath = path.join(
      this.outputDirectory,
      `minio-migration-${timestamp()}-${status}.json`,
    );
    const temporaryPath = `${outputPath}.${process.pid}.tmp`;
    try {
      await fs.promises.writeFile(
        temporaryPath,
        `${JSON.stringify(payload, null, 2)}\n`,
        { encoding: 'utf8', flag: 'wx' },
      );
      await fs.promises.rename(temporaryPath, outputPath);
      return outputPath;
    } catch (error) {
      await fs.promises.rm(temporaryPath, { force: true }).catch(() => undefined);
      throw error;
    }
  }
}
