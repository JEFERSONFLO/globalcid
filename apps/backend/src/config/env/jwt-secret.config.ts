export function validateJwtEnvironment(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const secret = config.JWT_SECRET;

  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT_SECRET debe contener al menos 32 caracteres');
  }

  return config;
}
