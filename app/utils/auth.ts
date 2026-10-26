export function ensureTokenExists(token: string | null | undefined): string {
  if (!token) {
    throw new Error("Token no disponible");
  }
  return token;
}
