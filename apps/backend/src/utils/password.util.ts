import * as bcrypt from 'bcryptjs';

/**
 * Hashea una contraseña usando bcrypt.
 * @param password Contraseña en texto plano
 * @param saltRounds Número de saltos para bcrypt (default: 10)
 * @returns Hash de la contraseña
 */
export async function hashPassword(
  password: string,
  saltRounds = 10,
): Promise<string> {
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Verifica si una contraseña coincide con un hash
 * @param password Contraseña en texto plano
 * @param hash Hash a verificar
 * @returns true si coinciden, false si no
 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}
