import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import {
  LegacyReference,
  MigrationFile,
  MigrationInventory,
} from './migration.types';

function normalizeRelativePath(value: string): string | null {
  const normalized = value.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  const segments = normalized.split('/').filter(Boolean);
  if (
    segments.length === 0 ||
    segments.some(segment => segment === '.' || segment === '..')
  ) {
    return null;
  }
  return segments.join('/');
}

function legacyPathCandidates(value: string): string[] {
  if (!/^https?:\/\//i.test(value)) return [];

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(new URL(value).pathname);
  } catch {
    return [];
  }
  if (decodedPath.includes('\\')) return [];

  const segments = decodedPath.split('/').filter(Boolean);
  const uploadsIndex = segments.indexOf('uploads');
  if (uploadsIndex < 0 || uploadsIndex === segments.length - 1) return [];

  const relativePath = normalizeRelativePath(
    segments.slice(uploadsIndex + 1).join('/'),
  );
  if (!relativePath) return [];

  const candidates = [relativePath];
  if (relativePath.startsWith('local/Files/')) {
    candidates.push(relativePath.slice('local/'.length));
  }
  return candidates;
}

export function legacyUrlToRelativePath(
  value: string,
  existingPaths: Set<string>,
): string | null {
  return (
    legacyPathCandidates(value).find(candidate => existingPaths.has(candidate)) ??
    null
  );
}

export function classifyRelativePath(
  relativePath: string,
): 'public' | 'private' {
  const normalized = `/${relativePath.replace(/\\/g, '/')}/`;
  if (
    normalized.includes('/Driver/DriverFace/') ||
    normalized.includes('/Driver/Vehicles/Documents/')
  ) {
    return 'private';
  }
  return 'public';
}

export async function sha256File(filePath: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(filePath)) {
    hash.update(chunk);
  }
  return hash.digest('hex');
}

async function enumerateFiles(root: string): Promise<string[]> {
  const files: string[] = [];

  async function visit(directory: string): Promise<void> {
    const entries = await fs.promises.readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(entryPath);
      } else if (entry.isFile()) {
        files.push(entryPath);
      }
    }
  }

  await visit(root);
  return files;
}

export async function buildMigrationInventory(
  uploadsRoot: string,
  references: LegacyReference[],
): Promise<MigrationInventory> {
  const root = path.resolve(uploadsRoot);
  const localPaths = await enumerateFiles(root);
  const relativePaths = localPaths.map(localPath =>
    path.relative(root, localPath).split(path.sep).join('/'),
  );
  const existingPaths = new Set(relativePaths);

  const files: MigrationFile[] = await Promise.all(
    localPaths.map(async (localPath, index) => {
      const relativePath = relativePaths[index];
      const visibility = classifyRelativePath(relativePath);
      const stats = await fs.promises.stat(localPath);
      return {
        localPath,
        relativePath,
        key: relativePath,
        bucket:
          visibility === 'private'
            ? 'globalcid-private'
            : 'globalcid-public',
        visibility,
        size: stats.size,
        sha256: await sha256File(localPath),
      };
    }),
  );

  const filesByRelativePath = new Map(
    files.map(file => [file.relativePath, file]),
  );
  const referencedPaths = new Set<string>();
  const rowUpdates: MigrationInventory['rowUpdates'] = [];
  const externalReferences: LegacyReference[] = [];
  const invalidReferences: LegacyReference[] = [];
  const errors: string[] = [];

  for (const reference of references) {
    const relativePath = legacyUrlToRelativePath(reference.value, existingPaths);
    if (relativePath) {
      const file = filesByRelativePath.get(relativePath)!;
      referencedPaths.add(relativePath);
      rowUpdates.push({
        ...reference,
        localPath: file.localPath,
        locator: `s3://${file.bucket}/${file.key}`,
      });
      continue;
    }

    if (legacyPathCandidates(reference.value).length > 0) {
      errors.push(
        `${reference.table}.${reference.column} id=${reference.id}: archivo local no encontrado para ${reference.value}`,
      );
    } else if (
      /^https?:\/\//i.test(reference.value) ||
      reference.value.startsWith('s3://')
    ) {
      externalReferences.push(reference);
    } else {
      invalidReferences.push(reference);
    }
  }

  return {
    files,
    rowUpdates,
    unreferencedFiles: files.filter(
      file => !referencedPaths.has(file.relativePath),
    ),
    externalReferences,
    invalidReferences,
    errors,
  };
}
