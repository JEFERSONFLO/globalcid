import { createHash } from 'crypto';
import { generateOpaqueSession, hashOpaqueSession } from './opaque-session';

describe('opaque-session: generacion y almacenamiento', () => {
  it('genera tokens aleatorios de 256 bits, diferentes en cada sesion', () => {
    const first = generateOpaqueSession();
    const second = generateOpaqueSession();
    expect(Buffer.from(first.token, 'base64url')).toHaveLength(32);
    expect(first.token).not.toEqual(second.token);
    expect(first.digest).not.toEqual(second.digest);
    expect(first.token.split('.')).toHaveLength(1);
  });

  it('guarda SHA-256 hex del token, nunca el token sin procesar', () => {
    const { token, digest } = generateOpaqueSession();
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(digest).toBe(createHash('sha256').update(token).digest('hex'));
    expect(hashOpaqueSession(token)).toBe(digest);
    expect(digest).not.toBe(token);
  });
});
