# MinIO Object Storage Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate every local backend asset to public/private MinIO buckets, persist stable `s3://` locators, resolve those locators safely in API responses, and route all future uploads through MinIO.

**Architecture:** A focused `ObjectStorageService` wraps AWS SDK v3 and owns key validation, bucket selection, uploads, deletion, public URLs, and private presigning. `FileUploadService` keeps MIME/name/temporary-file responsibilities and persists locators; a global response interceptor resolves locators without changing repository contracts. A standalone, idempotent migration CLI inventories local files and database references, creates a database backup, uploads and verifies objects, and updates PostgreSQL in one transaction.

**Tech Stack:** NestJS 11, TypeScript 6, Jest 30, AWS SDK v3 S3 client/presigner, PostgreSQL 18, `pg`, Docker Compose, MinIO/`mc`, pnpm 11.

**Spec:** `docs/superpowers/specs/2026-09-20-minio-object-storage-migration-design.md`

## Global Constraints

- Public bucket: `globalcid-public`; private bucket: `globalcid-private`.
- Only the public bucket receives anonymous download permission.
- Private URLs expire after 900 seconds by default.
- Persist `s3://<bucket>/<key>`; never persist a presigned URL.
- Keep external Google URLs and the invalid value `AAAAA` unchanged.
- Preserve all 39 local files after migration; do not delete `uploads` or `globalcid-uploads`.
- Dry-run must report 39 files, 42 migrable rows, 36 referenced files, three unreferenced files, two external URLs, and one invalid value.
- Apply must create a fresh PostgreSQL dump before uploading or updating.
- A missing file, checksum mismatch, unexpected row count, or bucket policy failure aborts before the database commit.
- The current checkout has no `.git` metadata. Run each commit step only after the user initializes or restores Git; otherwise record completion in this plan without inventing repository history.
- Run commands from `C:\globalcid\globalcid-backend` unless a step explicitly names another working directory.
- Never commit `.env`, database dumps, migration manifests, credentials, or presigned URLs.

## Review Focus

- Keys containing `..`, backslashes, absolute prefixes, or encoded traversal must be rejected; Task 2 pins this behavior.
- Malformed `s3://` values and locators naming an unconfigured bucket must fail closed rather than leak or construct a URL; Tasks 2 and 3 test this.
- One physical default image is referenced by multiple rows; Task 5 tests deduplicated object upload with all rows retained for update.
- A partial MinIO upload or checksum mismatch must leave PostgreSQL untouched; Task 6 tests the transaction boundary and pre-commit verification.
- HTTP(S) URLs from Google and ordinary invalid strings such as `AAAAA` must pass through unchanged; Tasks 3 and 5 test both classes.

---

## File Structure

### Create

- `src/infrastructure/object-storage/object-storage.types.ts` — shared storage input and parsed-locator types.
- `src/infrastructure/object-storage/object-storage.config.ts` — strict environment parsing and bucket allowlist.
- `src/infrastructure/object-storage/object-storage.service.ts` — S3 operations and locator resolution.
- `src/infrastructure/object-storage/object-storage.service.spec.ts` — key, locator, upload, public URL, private URL, and deletion tests.
- `src/infrastructure/object-storage/asset-locator.interceptor.ts` — recursive response transformation with per-request cache.
- `src/infrastructure/object-storage/asset-locator.interceptor.spec.ts` — nested response and failure-mode tests.
- `src/infrastructure/object-storage/object-storage.module.ts` — Nest providers/exports.
- `src/infrastructure/file-upload/fileUploadService.minio.integration.spec.ts` — opt-in live MinIO upload/read/delete verification.
- `src/infrastructure/object-storage/migration/migration.types.ts` — manifest and database-reference contracts.
- `src/infrastructure/object-storage/migration/inventory.ts` — filesystem classification and legacy URL mapping.
- `src/infrastructure/object-storage/migration/inventory.spec.ts` — inventory/mapping tests discoverable under Jest's `rootDir: src`.
- `src/infrastructure/object-storage/migration/database.ts` — allowlisted reads and exact transactional updates.
- `src/infrastructure/object-storage/migration/database.spec.ts` — query and rollback tests using a mocked `pg` client boundary.
- `src/infrastructure/object-storage/migration/runner.ts` — backup, upload, verification, manifest, and apply orchestration.
- `src/infrastructure/object-storage/migration/runner.spec.ts` — dry-run, idempotence, preflight failure, and apply tests.
- `scripts/migrate-uploads-to-minio.ts` — CLI argument parsing and exit codes.

### Modify

- `../docker-compose.yml` — create and configure public/private buckets.
- `.env` — local S3 endpoint, credentials, buckets, public URL, and TTL.
- `.env.example` — documented S3 keys without production credentials.
- `package.json` and `pnpm-lock.yaml` — AWS SDK dependencies and migration scripts.
- `src/app.module.ts` — register the storage module and global response interceptor.
- `src/infrastructure/file-upload/file-upload.module.ts` — import/export the new storage dependency.
- `src/infrastructure/file-upload/fileUploadService.ts` — write/delete via S3 while retaining legacy-delete compatibility.
- `src/infrastructure/file-upload/fileUploadService.spec.ts` — verify locator persistence and temporary cleanup.
- Eight upload/default-asset use cases and their existing specs — replace `urlBase`/direct SFTP with explicit visibility and persist the default-image locator.
- `docs/superpowers/specs/2026-09-20-minio-object-storage-migration-design.md` only if implementation uncovers a genuine design contradiction; do not silently alter requirements.

---

### Task 1: MinIO Buckets and Runtime Configuration

**Files:**
- Modify: `../docker-compose.yml:39-51`
- Modify: `.env`
- Create: `.env.example`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Interfaces:**
- Consumes: running `minio` service at `http://localhost:9000`.
- Produces: buckets `globalcid-public` and `globalcid-private`; environment variables consumed by `loadObjectStorageConfig()` in Task 2.

- [ ] **Step 1: Run a failing bucket/config probe**

Run from `C:\globalcid`:

```powershell
$rendered = docker compose config
if ($rendered -notmatch 'globalcid-public' -or $rendered -notmatch 'globalcid-private') { throw 'Los buckets nuevos todavía no están configurados' }
```

Expected: FAIL with `Los buckets nuevos todavía no están configurados`.

- [ ] **Step 2: Update the MinIO initializer**

Replace the current `minio-create-buckets` command body with:

```yaml
entrypoint: >
  /bin/sh -c "
  until mc alias set local http://minio:9000 minioadmin minioadmin; do sleep 2; done;
  mc mb --ignore-existing local/globalcid-uploads;
  mc mb --ignore-existing local/globalcid-public;
  mc mb --ignore-existing local/globalcid-private;
  mc anonymous set download local/globalcid-public;
  mc anonymous set none local/globalcid-private;
  exit 0;
  "
```

Do not remove `globalcid-uploads` or its volume data.

- [ ] **Step 3: Add local S3 environment values**

Append these non-duplicated keys to `.env`:

```env
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_PUBLIC_BUCKET=globalcid-public
S3_PRIVATE_BUCKET=globalcid-private
S3_PUBLIC_URL=http://localhost:9000
S3_FORCE_PATH_STYLE=true
S3_SIGNED_URL_TTL_SECONDS=900
```

Create `.env.example` with the same S3 key names and documented local-development values above, but do not copy any unrelated secret from `.env`.

- [ ] **Step 4: Install the S3 SDK and add migration commands**

Run:

```powershell
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

Add to `package.json` scripts:

```json
"migrate:minio:dry-run": "ts-node -r tsconfig-paths/register scripts/migrate-uploads-to-minio.ts --dry-run",
"migrate:minio:apply": "ts-node -r tsconfig-paths/register scripts/migrate-uploads-to-minio.ts --apply"
```

- [ ] **Step 5: Recreate only the one-shot initializer and verify policies**

Run:

```powershell
docker compose -f ..\docker-compose.yml up -d --force-recreate minio-create-buckets
docker compose -f ..\docker-compose.yml ps -a
```

Expected: `globalcid-minio` remains healthy and `globalcid-minio-init` exits with code 0.

Use the existing `mc` image to verify:

```powershell
docker run --rm --network globalcid_default --entrypoint /bin/sh quay.io/minio/mc:RELEASE.2025-07-16T15-35-03Z -c "mc alias set local http://minio:9000 minioadmin minioadmin >/dev/null && mc anonymous get local/globalcid-public && mc anonymous get local/globalcid-private"
```

Expected: public reports `download`; private reports no anonymous access.

- [ ] **Step 6: Re-run the configuration probe**

Run the Step 1 probe again.

Expected: PASS without output.

- [ ] **Step 7: Commit when Git is available**

```bash
git add ../docker-compose.yml .env.example package.json pnpm-lock.yaml
git commit -m "chore: configure public and private MinIO buckets"
```

---

### Task 2: Object Storage Service

**Files:**
- Create: `src/infrastructure/object-storage/object-storage.types.ts`
- Create: `src/infrastructure/object-storage/object-storage.config.ts`
- Create: `src/infrastructure/object-storage/object-storage.service.ts`
- Create: `src/infrastructure/object-storage/object-storage.service.spec.ts`
- Create: `src/infrastructure/object-storage/object-storage.module.ts`

**Interfaces:**
- Consumes: environment keys from Task 1 and AWS SDK `S3Client`.
- Produces: `normalizeObjectKey(key: string): string`, `parseStorageLocator(value: string): StorageLocator | null`, and injectable `ObjectStorageService` with `putObject`, `deleteLocator`, `verifyObject`, and `resolveLocator`.

- [ ] **Step 1: Write failing key and locator tests**

Create `object-storage.service.spec.ts` with tests equivalent to:

```ts
it.each(['../secret.png', '/absolute.png', 'Files\\avatar.png', 'Files/%2e%2e/secret.png'])(
  'rejects unsafe key %s',
  key => expect(() => normalizeObjectKey(key)).toThrow('Clave S3 inválida'),
);

it('parses an allowed locator without changing its key', () => {
  expect(parseStorageLocator('s3://globalcid-public/Files/avatar.png')).toEqual({
    bucket: 'globalcid-public',
    key: 'Files/avatar.png',
  });
});

it('rejects a locator for an unconfigured bucket', async () => {
  await expect(service.resolveLocator('s3://other/private.png')).rejects.toThrow(
    'Bucket S3 no permitido',
  );
});
```

- [ ] **Step 2: Run the tests and verify RED**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/object-storage.service.spec.ts
```

Expected: FAIL because the object-storage files do not exist.

- [ ] **Step 3: Define exact shared contracts**

Create `object-storage.types.ts`:

```ts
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
```

Create `object-storage.config.ts` with a `loadObjectStorageConfig(config: ConfigService)` function that requires every Task 1 variable, parses `S3_SIGNED_URL_TTL_SECONDS` as a positive integer, and returns:

```ts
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
```

- [ ] **Step 4: Implement key and locator validation**

Export pure functions from `object-storage.service.ts`:

```ts
export function normalizeObjectKey(value: string): string {
  if (!value || /^[\\/]/.test(value) || value.includes('\\')) {
    throw new BadRequestException('Clave S3 inválida');
  }
  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    throw new BadRequestException('Clave S3 inválida');
  }
  const segments = decoded.split('/').filter(Boolean);
  if (segments.some(segment => segment === '.' || segment === '..')) {
    throw new BadRequestException('Clave S3 inválida');
  }
  return segments.join('/');
}

export function parseStorageLocator(value: string): StorageLocator | null {
  if (!value.startsWith('s3://')) return null;
  const match = /^s3:\/\/([^/]+)\/(.+)$/.exec(value);
  if (!match) throw new InternalServerErrorException('Localizador S3 inválido');
  return { bucket: match[1], key: normalizeObjectKey(match[2]) };
}
```

- [ ] **Step 5: Implement `ObjectStorageService`**

Construct `S3Client` from `loadObjectStorageConfig`. Implement these exact signatures:

```ts
putObject(input: PutStorageObjectInput): Promise<string>
deleteLocator(locator: string): Promise<void>
verifyObject(locator: string, expected: { size: number; sha256: string }): Promise<void>
resolveLocator(value: string): Promise<string>
```

`putObject` selects the configured bucket from `visibility`, sends `PutObjectCommand` with `ContentType` and optional `Metadata: { sha256 }`, and returns `s3://${bucket}/${key}`. `verifyObject` sends `HeadObjectCommand` and requires both `ContentLength` and `Metadata.sha256` to equal the expected values. `resolveLocator` returns non-`s3://` values unchanged, validates the bucket allowlist, builds a URL with encoded path segments for the public bucket, and uses `getSignedUrl(..., { expiresIn: signedUrlTtlSeconds })` for the private bucket.

- [ ] **Step 6: Add mock-client behavior tests**

Test that:

```ts
await expect(service.putObject({
  body: Buffer.from('image'),
  key: 'Files/avatar.png',
  contentType: 'image/png',
  visibility: 'public',
})).resolves.toBe('s3://globalcid-public/Files/avatar.png');

await expect(service.resolveLocator('https://lh3.googleusercontent.com/avatar')).resolves.toBe(
  'https://lh3.googleusercontent.com/avatar',
);

await expect(service.resolveLocator('AAAAA')).resolves.toBe('AAAAA');
```

Assert the public result is `http://localhost:9000/globalcid-public/Files/avatar.png`, private resolution calls the presigner with 900 seconds, and deletion sends the parsed bucket/key.

- [ ] **Step 7: Create and export the module**

Create `object-storage.module.ts`:

```ts
@Global()
@Module({
  providers: [ObjectStorageService],
  exports: [ObjectStorageService],
})
export class ObjectStorageModule {}
```

- [ ] **Step 8: Run focused tests and build**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/object-storage.service.spec.ts
pnpm run build
```

Expected: tests PASS and Nest build exits 0.

- [ ] **Step 9: Commit when Git is available**

```bash
git add src/infrastructure/object-storage
git commit -m "feat: add MinIO object storage service"
```

---

### Task 3: Response Locator Resolution

**Files:**
- Create: `src/infrastructure/object-storage/asset-locator.interceptor.ts`
- Create: `src/infrastructure/object-storage/asset-locator.interceptor.spec.ts`
- Modify: `src/app.module.ts`

**Interfaces:**
- Consumes: `ObjectStorageService.resolveLocator(value: string): Promise<string>` from Task 2.
- Produces: global `AssetLocatorInterceptor` that preserves response shape and resolves nested string locators once per request.

- [ ] **Step 1: Write failing recursive-resolution tests**

Cover nested arrays/objects, duplicate locator caching, external URLs, `AAAAA`, `Date`, `Buffer`, and malformed locators:

```ts
it('resolves nested locators once and preserves external values', async () => {
  storage.resolveLocator.mockImplementation(async value =>
    value.startsWith('s3://') ? `resolved:${value}` : value,
  );
  const payload = {
    avatar: 's3://globalcid-public/Files/a.png',
    nested: ['s3://globalcid-public/Files/a.png', 'https://google.test/a', 'AAAAA'],
  };

  await expect(interceptor.transformPayload(payload)).resolves.toEqual({
    avatar: 'resolved:s3://globalcid-public/Files/a.png',
    nested: ['resolved:s3://globalcid-public/Files/a.png', 'https://google.test/a', 'AAAAA'],
  });
  expect(storage.resolveLocator).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run the test and verify RED**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/asset-locator.interceptor.spec.ts
```

Expected: FAIL because the interceptor is missing.

- [ ] **Step 3: Implement the interceptor**

Implement `NestInterceptor` and expose `transformPayload(value, cache = new Map())` for direct testing. Recurse only through arrays and plain objects; return `Date`, `Buffer`, streams, `null`, numbers, and booleans unchanged. Resolve only strings beginning with `s3://`; cache each promise by the complete locator.

Use RxJS:

```ts
intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
  const cache = new Map<string, Promise<string>>();
  return next.handle().pipe(mergeMap(value => this.transformPayload(value, cache)));
}
```

- [ ] **Step 4: Register globally**

Import `ObjectStorageModule` in `AppModule` and add:

```ts
{
  provide: APP_INTERCEPTOR,
  useClass: AssetLocatorInterceptor,
}
```

Keep the existing throttler guard registration unchanged.

- [ ] **Step 5: Run tests and build**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/asset-locator.interceptor.spec.ts
pnpm run build
```

Expected: PASS and exit 0.

- [ ] **Step 6: Commit when Git is available**

```bash
git add src/app.module.ts src/infrastructure/object-storage/asset-locator.interceptor.ts src/infrastructure/object-storage/asset-locator.interceptor.spec.ts
git commit -m "feat: resolve S3 locators in API responses"
```

---

### Task 4: Route New Uploads Through MinIO

**Files:**
- Modify: `src/infrastructure/file-upload/fileUploadService.ts`
- Modify: `src/infrastructure/file-upload/fileUploadService.spec.ts`
- Create: `src/infrastructure/file-upload/fileUploadService.minio.integration.spec.ts`
- Modify: `src/infrastructure/file-upload/file-upload.module.ts`
- Modify: `src/aplication/use-cases/admin/admin/admin.use-case.ts`
- Modify: `src/aplication/use-cases/admin/company/company.use-case.ts`
- Modify: `src/aplication/use-cases/app/auth/register-driver-account.use-case.ts`
- Modify: `src/aplication/use-cases/app/auth/register.use-case.ts`
- Modify: `src/aplication/use-cases/app/user/user.use-case.ts`
- Modify: `src/aplication/use-cases/files/upload-avatar.use-case.ts`
- Create: `src/aplication/use-cases/files/upload-avatar.use-case.spec.ts`
- Modify: `src/aplication/use-cases/panelbus/company/company.use-case.ts`
- Modify: `src/aplication/use-cases/panelbus/CompanyTenant/users/Users.use-case.ts`
- Modify: their existing `*.spec.ts` files where upload options are asserted.

**Interfaces:**
- Consumes: `ObjectStorageService.putObject` and `deleteLocator` from Task 2.
- Produces: `FileUploadService.uploadGeneric(...): Promise<string>` returning a persistent locator; every call supplies `visibility` explicitly.

- [ ] **Step 1: Change tests first to express the new contract**

Update the shared test options to:

```ts
const options = {
  mimetypesAllowed: ['image/png'],
  remotePath: '/Files/User/account-1/Driver/Avatar/',
  visibility: 'public' as const,
};
```

Construct the service with an object-storage mock and legacy SFTP mock. Assert:

```ts
expect(objectStorage.putObject).toHaveBeenCalledWith(expect.objectContaining({
  key: 'Files/User/account-1/Driver/Avatar/temporary-file.png',
  contentType: 'image/png',
  visibility: 'public',
}));
expect(result).toBe('s3://globalcid-public/Files/User/account-1/Driver/Avatar/temporary-file.png');
```

Add a failing test proving a temporary file is removed when S3 upload rejects.

- [ ] **Step 2: Run focused tests and verify RED**

```powershell
pnpm test -- --runInBand src/infrastructure/file-upload/fileUploadService.spec.ts
```

Expected: FAIL because `urlBase` is still required and S3 is not called.

- [ ] **Step 3: Modify `FileUploadService` minimally**

Inject both services during the transition:

```ts
constructor(
  private readonly objectStorage: ObjectStorageService,
  private readonly legacySftp: SftpService,
) {}
```

Replace `urlBase` with required `visibility: StorageVisibility`. Build the key with `path.posix.join(remotePath.replace(/^[/\\]+/, ''), finalFileName)`, then call `objectStorage.putObject`. Continue deleting the Multer temporary in `finally`.

For compensation deletion:

```ts
if (publicUrl.startsWith('s3://')) {
  await this.objectStorage.deleteLocator(publicUrl);
  return;
}
const filename = path.posix.basename(new URL(publicUrl).pathname);
await this.legacySftp.deleteFile(remotePath, filename);
```

- [ ] **Step 4: Mark every upload explicitly**

Apply this mapping and remove every `urlBase` option:

| Use case | Path purpose | Visibility |
|---|---|---|
| Admin company logo | company avatar/logo | `public` |
| Admin/staff avatar | user avatar | `public` |
| APK upload | application download | `public` |
| Driver account avatar | driver avatar | `public` |
| Driver face | biometric face image | `private` |
| Vehicle photo | gallery photo | `public` |
| Vehicle document | document image | `private` |
| App user avatar | user avatar | `public` |
| Panel-bus company logo | company avatar/logo | `public` |
| Panel-bus user avatar | user avatar | `public` |

Change the registration default from its hard-coded HTTP URL to:

```ts
's3://globalcid-public/local/Files/default/default.png'
```

Replace the unused direct-SFTP implementation in `UploadAvatarUseCase` with `FileUploadService.uploadGeneric` using `remotePath: '/avatars'`, `visibility: 'public'`, the existing timestamped filename rule, and the same return interface populated with the returned locator in `path`.

Update use-case specs to assert `visibility` and the absence of `urlBase`.

- [ ] **Step 5: Wire module dependencies**

Import `ObjectStorageModule` in `FileUploadModule`; keep `SftpService` available only for deleting a legacy upload during compensation. Export only `FileUploadService`.

- [ ] **Step 6: Run all affected tests**

```powershell
pnpm test -- --runInBand src/infrastructure/file-upload/fileUploadService.spec.ts src/aplication/use-cases/app/auth/register-driver-account.use-case.spec.ts src/aplication/use-cases/app/user/user.use-case.spec.ts src/aplication/use-cases/admin/company/company.use-case.spec.ts
```

Expected: all listed suites PASS.

- [ ] **Step 7: Prove there are no legacy URL builders in active upload code**

```powershell
rg -n "urlBase:|globalcid\.vynacode\.com/uploads|app-reservas\.nextboost\.tech/Images|ftpService\.uploadFile" src/aplication src/infrastructure/file-upload -g '*.ts' -g '!*.spec.ts'
```

Expected: no matches. Legacy deletion remains encapsulated in `FileUploadService` through `legacySftp.deleteFile`, not `uploadFile`.

- [ ] **Step 8: Run build and complete suite**

```powershell
pnpm run build
pnpm test -- --runInBand
```

Expected: build exits 0 and Jest reports zero failed suites. Report any pre-existing failure by suite name before proceeding.

- [ ] **Step 9: Add an opt-in live MinIO integration test**

Create `fileUploadService.minio.integration.spec.ts`. Skip unless `RUN_MINIO_INTEGRATION === '1'`. With the real `ConfigService` and `ObjectStorageService`, create a temporary PNG-like file, call `uploadGeneric` once as public and once as private, assert both returned values start with the configured `s3://` bucket, resolve both locators, verify the public URL has no signing query and the private URL does, then delete both locators in `finally`.

Run:

```powershell
$env:RUN_MINIO_INTEGRATION='1'
pnpm test -- --runInBand src/infrastructure/file-upload/fileUploadService.minio.integration.spec.ts
Remove-Item Env:RUN_MINIO_INTEGRATION
```

Expected: PASS and no test keys remain in either bucket.

- [ ] **Step 10: Commit when Git is available**

```bash
git add src/infrastructure/file-upload src/aplication/use-cases
git commit -m "feat: store new uploads in MinIO"
```

---

### Task 5: Deterministic Migration Inventory

**Files:**
- Create: `src/infrastructure/object-storage/migration/migration.types.ts`
- Create: `src/infrastructure/object-storage/migration/inventory.ts`
- Create: `src/infrastructure/object-storage/migration/inventory.spec.ts`

**Interfaces:**
- Consumes: filesystem root and database rows shaped as `LegacyReference`.
- Produces: `buildMigrationInventory(uploadsRoot, references): Promise<MigrationInventory>` containing files, row updates, external values, invalid values, and errors.

- [ ] **Step 1: Define contracts in the test**

Use these contracts in `migration.types.ts`:

```ts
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
  visibility: 'public' | 'private';
  size: number;
  sha256: string;
}

export interface RowUpdate extends LegacyReference {
  localPath: string;
  locator: string;
}
```

Write fixture-based tests for `/uploads/Files`, `/uploads/local/Files/default`, historical `/uploads/local/Files/{id}`, doubled slashes, one shared file referenced by three rows, Google URLs, `AAAAA`, and a missing local file.

- [ ] **Step 2: Run inventory tests and verify RED**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/migration/inventory.spec.ts
```

Expected: FAIL because `buildMigrationInventory` does not exist.

- [ ] **Step 3: Implement pure path mapping and classification**

Export:

```ts
legacyUrlToRelativePath(value: string, existingPaths: Set<string>): string | null
classifyRelativePath(relativePath: string): 'public' | 'private'
sha256File(filePath: string): Promise<string>
buildMigrationInventory(uploadsRoot: string, references: LegacyReference[]): Promise<MigrationInventory>
```

Classification returns private only when normalized segments contain `Driver/DriverFace` or `Driver/Vehicles/Documents`; all other local files are public. Enumerate each physical file once, but preserve one `RowUpdate` per database row.

- [ ] **Step 4: Pin deduplication and unreferenced-file behavior**

In a temporary directory create four files, reference the same default file from three synthetic rows, and leave three files unreferenced. Assert:

```ts
expect(inventory.files).toHaveLength(4);
expect(inventory.rowUpdates).toHaveLength(3);
expect(new Set(inventory.rowUpdates.map(row => row.localPath)).size).toBe(1);
expect(inventory.unreferencedFiles).toHaveLength(3);
expect(inventory.externalReferences).toHaveLength(0);
expect(inventory.invalidReferences).toEqual([]);
expect(inventory.errors).toEqual([]);
```

The exact 39/42/36 live counts remain an execution gate in Tasks 6 and 7, where real database references are available without committing identifiers into a test fixture.

- [ ] **Step 5: Run the inventory tests**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/migration/inventory.spec.ts
```

Expected: PASS.

- [ ] **Step 6: Commit when Git is available**

```bash
git add src/infrastructure/object-storage/migration/migration.types.ts src/infrastructure/object-storage/migration/inventory.ts src/infrastructure/object-storage/migration/inventory.spec.ts
git commit -m "feat: inventory legacy upload migration"
```

---

### Task 6: Safe Migration Runner

**Files:**
- Create: `src/infrastructure/object-storage/migration/database.ts`
- Create: `src/infrastructure/object-storage/migration/database.spec.ts`
- Create: `src/infrastructure/object-storage/migration/runner.ts`
- Create: `src/infrastructure/object-storage/migration/runner.spec.ts`
- Create: `scripts/migrate-uploads-to-minio.ts`

**Interfaces:**
- Consumes: Task 5 inventory, `ObjectStorageService`, `DATABASE_URL`, filesystem paths, and Docker Compose PostgreSQL.
- Produces: CLI modes `--dry-run` and `--apply`, JSON manifests, timestamped database dump, verified S3 objects, and exact transactional database updates.

- [ ] **Step 1: Write failing database-boundary tests**

Define the only allowed storage columns:

```ts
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
```

Test `loadLegacyReferences(client)` reads only this allowlist. Test `applyRowUpdates(client, updates)` issues `BEGIN`, exact updates requiring both ID and old value, verifies each `rowCount === 1`, then `COMMIT`; any zero/multiple count must issue `ROLLBACK` and throw.

- [ ] **Step 2: Write failing runner tests**

Use fakes for backup, storage, manifest writer, and database boundary. Pin these cases:

```ts
it('dry-run never backs up, uploads, or updates', async () => {
  const result = await runner.run('dry-run');
  expect(result.counts).toEqual({ files: 39, rows: 42, referencedFiles: 36 });
  expect(backup.create).not.toHaveBeenCalled();
  expect(storage.putObject).not.toHaveBeenCalled();
  expect(database.applyRowUpdates).not.toHaveBeenCalled();
});

it('does not open a transaction when object verification fails', async () => {
  storage.verifyObject.mockRejectedValue(new Error('checksum mismatch'));
  await expect(runner.run('apply')).rejects.toThrow('checksum mismatch');
  expect(database.applyRowUpdates).not.toHaveBeenCalled();
});
```

- [ ] **Step 3: Run tests and verify RED**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/migration/database.spec.ts src/infrastructure/object-storage/migration/runner.spec.ts
```

Expected: FAIL because the database and runner modules are missing.

- [ ] **Step 4: Implement the database boundary**

Use `pg.Pool` with `DATABASE_URL`. Quote identifiers only from `MIGRATED_COLUMNS`; bind all values. The update shape must be:

```sql
UPDATE "AllowedTable"
SET "allowedColumn" = $1
WHERE "id"::text = $2
  AND "allowedColumn" = $3
```

Return the exact set of `LegacyReference` values and close clients/pools in `finally`.

- [ ] **Step 5: Implement backup creation**

Before any S3 write, spawn Docker without a shell:

```ts
spawn('docker', [
  'compose', '-f', composePath,
  'exec', '-T', 'postgres',
  'pg_dump', '--username', 'postgres', '--dbname', 'globalcid',
  '--format=custom', '--no-owner', '--no-privileges',
]);
```

Pipe stdout to `database/backup/globalcid-pre-minio-YYYYMMDD-HHMMSS.dump`, pipe stderr to a bounded diagnostic buffer, reject on a nonzero exit, and remove only the incomplete dump file on failure.

- [ ] **Step 6: Implement upload and verification**

For every `MigrationFile`, send `ContentType`, `Metadata: { sha256 }`, and its deterministic bucket/key. Verify with `HeadObjectCommand` that `ContentLength` and `Metadata.sha256` match. Process with bounded concurrency of four and await all verification before calling `applyRowUpdates`.

- [ ] **Step 7: Implement manifests**

Write JSON to `database/backup/minio-migration-YYYYMMDD-HHMMSS-{dry-run|applied}.json` with counts, old value, locator, relative path, bucket, key, size, checksum, and status. Exclude credentials and presigned URLs. Use an atomic temporary filename in the same directory followed by `rename`.

- [ ] **Step 8: Implement CLI behavior**

`scripts/migrate-uploads-to-minio.ts` accepts exactly one of `--dry-run` or `--apply`, loads `.env`, prints count summaries, and sets `process.exitCode = 1` on error. Reject unknown/missing modes with:

```text
Uso: pnpm migrate:minio:dry-run | pnpm migrate:minio:apply
```

- [ ] **Step 9: Run focused tests and full build**

```powershell
pnpm test -- --runInBand src/infrastructure/object-storage/migration/inventory.spec.ts src/infrastructure/object-storage/migration/database.spec.ts src/infrastructure/object-storage/migration/runner.spec.ts
pnpm run build
```

Expected: all focused suites PASS and build exits 0.

- [ ] **Step 10: Commit when Git is available**

```bash
git add scripts package.json pnpm-lock.yaml
git commit -m "feat: add safe MinIO migration runner"
```

---

### Task 7: Execute, Verify, and Preserve Recovery Artifacts

**Files:**
- Create at runtime: `../database/backup/globalcid-pre-minio-<timestamp>.dump`
- Create at runtime: `../database/backup/minio-migration-<timestamp>-dry-run.json`
- Create at runtime: `../database/backup/minio-migration-<timestamp>-applied.json`
- Do not modify or delete: `uploads/**`

**Interfaces:**
- Consumes: all previous tasks and the running local PostgreSQL/MinIO stack.
- Produces: migrated objects, 42 `s3://` database values, verification evidence, backup, and audit manifest.

- [ ] **Step 1: Run the complete preflight suite**

```powershell
pnpm run build
pnpm test -- --runInBand
docker compose -f ..\docker-compose.yml config --quiet
docker compose -f ..\docker-compose.yml ps -a
```

Expected: build/test exit 0; PostgreSQL and MinIO are healthy; the initializer exited 0.

- [ ] **Step 2: Run dry-run and inspect its manifest**

```powershell
pnpm migrate:minio:dry-run
```

Expected summary:

```text
files=39
rows=42
referencedFiles=36
unreferencedFiles=3
externalReferences=2
invalidReferences=1
errors=0
```

Stop without `--apply` if any count differs.

- [ ] **Step 3: Execute apply**

```powershell
pnpm migrate:minio:apply
```

Expected: backup created first; 39 uploads verified; 42 row updates committed; applied manifest written; exit code 0.

- [ ] **Step 4: Verify PostgreSQL values**

Run an allowlisted union query through `docker compose exec -T postgres psql` and assert:

```text
s3_locators=42
google_urls=2
invalid_aaaaa=1
legacy_globalcid_upload_urls=0
```

Also verify the database remains healthy with `pg_isready`.

- [ ] **Step 5: Verify bucket contents and byte totals**

Use `mc find --json` or `mc stat --json` from the pinned `mc` image. Across public and private buckets assert exactly 39 keys and 9,275,831 bytes. Compare every manifest checksum with object metadata.

- [ ] **Step 6: Verify access controls**

Fetch a public manifest object without credentials and expect HTTP 200. Fetch a private object without credentials and expect HTTP 403. Resolve one private locator with `ObjectStorageService`, fetch its signed URL before expiry, and expect HTTP 200.

- [ ] **Step 7: Re-run the live upload integration and response tests**

Run the opt-in MinIO integration test from Task 4 and the interceptor suite:

```powershell
$env:RUN_MINIO_INTEGRATION='1'
pnpm test -- --runInBand src/infrastructure/file-upload/fileUploadService.minio.integration.spec.ts src/infrastructure/object-storage/asset-locator.interceptor.spec.ts
Remove-Item Env:RUN_MINIO_INTEGRATION
```

Expected: public/private uploads and deletions PASS; response transformation emits no `s3://` locator and preserves external URLs.

- [ ] **Step 8: Preserve recovery state**

Confirm the pre-migration dump, both manifests, and all 39 local source files exist. Do not run `docker compose down -v` and do not delete `uploads`.

- [ ] **Step 9: Run final verification**

```powershell
pnpm run build
pnpm test -- --runInBand
docker compose -f ..\docker-compose.yml ps -a
```

Expected: zero test failures; PostgreSQL and MinIO healthy.

- [ ] **Step 10: Commit when Git is available**

Do not commit database dumps or manifests containing row identifiers unless the repository policy explicitly permits them. Commit only reviewed code/configuration:

```bash
git add src scripts package.json pnpm-lock.yaml ../docker-compose.yml docs/superpowers
git commit -m "feat: migrate backend assets to MinIO"
```
