import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import { ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { loadObjectStorageConfig } from '../src/infrastructure/object-storage/object-storage.config';
import { ObjectStorageService } from '../src/infrastructure/object-storage/object-storage.service';

interface ManifestFile {
  bucket: string;
  key: string;
  size: number;
  sha256: string;
}

interface AppliedManifest {
  status: 'applied';
  files: ManifestFile[];
}

async function listBucket(client: S3Client, bucket: string) {
  let continuationToken: string | undefined;
  let objects = 0;
  let bytes = 0;
  do {
    const result = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        ContinuationToken: continuationToken,
      }),
    );
    for (const object of result.Contents ?? []) {
      objects += 1;
      bytes += object.Size ?? 0;
    }
    continuationToken = result.IsTruncated
      ? result.NextContinuationToken
      : undefined;
  } while (continuationToken);
  return { objects, bytes };
}

function encodeKey(key: string): string {
  return key
    .split('/')
    .map(segment => encodeURIComponent(segment))
    .join('/');
}

async function main(): Promise<void> {
  const workspaceRoot = path.resolve(__dirname, '..', '..');
  const backupDirectory = path.join(workspaceRoot, 'database', 'backup');
  const manifestName = (await fs.promises.readdir(backupDirectory))
    .filter(name => /^minio-migration-.*-applied\.json$/.test(name))
    .sort()
    .at(-1);
  if (!manifestName) throw new Error('No existe un manifiesto aplicado');

  const manifest = JSON.parse(
    await fs.promises.readFile(path.join(backupDirectory, manifestName), 'utf8'),
  ) as AppliedManifest;
  if (manifest.status !== 'applied') throw new Error('Manifiesto no aplicado');

  const configService = new ConfigService(process.env);
  const settings = loadObjectStorageConfig(configService);
  const storage = new ObjectStorageService(configService);
  const client = new S3Client({
    endpoint: settings.endpoint,
    region: settings.region,
    forcePathStyle: settings.forcePathStyle,
    credentials: {
      accessKeyId: settings.accessKey,
      secretAccessKey: settings.secretKey,
    },
  });

  for (const file of manifest.files) {
    await storage.verifyObject(`s3://${file.bucket}/${file.key}`, {
      size: file.size,
      sha256: file.sha256,
    });
  }

  const publicTotals = await listBucket(client, settings.publicBucket);
  const privateTotals = await listBucket(client, settings.privateBucket);
  const totalObjects = publicTotals.objects + privateTotals.objects;
  const totalBytes = publicTotals.bytes + privateTotals.bytes;
  if (totalObjects !== 39 || totalBytes !== 9_275_831) {
    throw new Error(
      `Totales S3 inesperados: objects=${totalObjects}, bytes=${totalBytes}`,
    );
  }

  const publicFile = manifest.files.find(
    file => file.bucket === settings.publicBucket,
  );
  const privateFile = manifest.files.find(
    file => file.bucket === settings.privateBucket,
  );
  if (!publicFile || !privateFile) {
    throw new Error('El manifiesto debe contener objetos públicos y privados');
  }

  const publicResponse = await fetch(
    await storage.resolveLocator(
      `s3://${publicFile.bucket}/${publicFile.key}`,
    ),
  );
  await publicResponse.body?.cancel();
  const privateUnsignedResponse = await fetch(
    `${settings.endpoint}/${encodeURIComponent(privateFile.bucket)}/${encodeKey(privateFile.key)}`,
  );
  await privateUnsignedResponse.body?.cancel();
  const privateSignedResponse = await fetch(
    await storage.resolveLocator(
      `s3://${privateFile.bucket}/${privateFile.key}`,
    ),
  );
  await privateSignedResponse.body?.cancel();

  if (publicResponse.status !== 200) {
    throw new Error(`Acceso público inesperado: ${publicResponse.status}`);
  }
  if (privateUnsignedResponse.status !== 403) {
    throw new Error(
      `Acceso privado sin firma inesperado: ${privateUnsignedResponse.status}`,
    );
  }
  if (privateSignedResponse.status !== 200) {
    throw new Error(
      `Acceso privado firmado inesperado: ${privateSignedResponse.status}`,
    );
  }

  console.log(`metadata_verified=${manifest.files.length}`);
  console.log(`objects=${totalObjects}`);
  console.log(`bytes=${totalBytes}`);
  console.log(`public_unsigned_status=${publicResponse.status}`);
  console.log(`private_unsigned_status=${privateUnsignedResponse.status}`);
  console.log(`private_signed_status=${privateSignedResponse.status}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
