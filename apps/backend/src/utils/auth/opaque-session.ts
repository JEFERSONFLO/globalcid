import { createHash, randomBytes } from 'crypto';

// The browser receives the random token. Only its irreversible digest is persisted.
export function generateOpaqueSession(): { token: string; digest: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, digest: hashOpaqueSession(token) };
}

export function hashOpaqueSession(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
