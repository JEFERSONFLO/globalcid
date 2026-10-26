import 'dotenv/config';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { ObjectStorageService } from '../src/infrastructure/object-storage/object-storage.service';
import { buildMigrationInventory } from '../src/infrastructure/object-storage/migration/inventory';
import { MigrationDatabase } from '../src/infrastructure/object-storage/migration/database';
import {
  AtomicMigrationManifestWriter,
  DockerDatabaseBackup,
  MigrationMode,
  MigrationRunner,
} from '../src/infrastructure/object-storage/migration/runner';

const USAGE = 'Uso: pnpm migrate:minio:dry-run | pnpm migrate:minio:apply';

function requestedMode(args: string[]): MigrationMode {
  if (args.length !== 1) throw new Error(USAGE);
  if (args[0] === '--dry-run') return 'dry-run';
  if (args[0] === '--apply') return 'apply';
  throw new Error(USAGE);
}

async function main(): Promise<void> {
  const mode = requestedMode(process.argv.slice(2));
  const backendRoot = path.resolve(__dirname, '..');
  const workspaceRoot = path.resolve(backendRoot, '..');
  const backupDirectory = path.join(workspaceRoot, 'database', 'backup');
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error('DATABASE_URL no está configurada');

  const database = new MigrationDatabase(databaseUrl);
  const storage = new ObjectStorageService(new ConfigService(process.env));
  const runner = new MigrationRunner({
    inventory: {
      build: async () =>
        buildMigrationInventory(
          path.join(backendRoot, 'uploads'),
          await database.loadLegacyReferences(),
        ),
    },
    backup: new DockerDatabaseBackup(
      path.join(workspaceRoot, 'docker-compose.yml'),
      backupDirectory,
    ),
    storage,
    database,
    manifests: new AtomicMigrationManifestWriter(backupDirectory),
  });

  const result = await runner.run(mode);
  for (const [name, value] of Object.entries(result.counts)) {
    console.log(`${name}=${value}`);
  }
  console.log(`manifest=${result.manifestPath}`);
  if (result.backupPath) console.log(`backup=${result.backupPath}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
