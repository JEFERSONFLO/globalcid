import { validateJwtEnvironment } from './jwt-secret.config';

describe('validateJwtEnvironment', () => {
  it('rechaza JWT_SECRET ausente', () => {
    expect(() => validateJwtEnvironment({})).toThrow('JWT_SECRET');
  });

  it('rechaza JWT_SECRET menor de 32 caracteres', () => {
    expect(() =>
      validateJwtEnvironment({ JWT_SECRET: 'secreto-corto' }),
    ).toThrow('al menos 32');
  });

  it('acepta y conserva un secreto fuerte', () => {
    const config = { JWT_SECRET: 'x'.repeat(64) };

    expect(validateJwtEnvironment(config)).toBe(config);
  });
});
