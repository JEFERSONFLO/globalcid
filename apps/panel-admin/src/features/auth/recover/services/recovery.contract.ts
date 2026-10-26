export function isRecoveryCodeValid(code: string): boolean {
  return /^\d{6}$/.test(code);
}

export function isRecoveryPasswordValid(
  password: string,
  confirmation: string,
): boolean {
  return password.length >= 8 && password === confirmation;
}

export function getRecoveryError(error: unknown): string {
  const status =
    typeof error === "object" && error !== null && "response" in error
      ? (error as { response?: { status?: number } }).response?.status
      : undefined;

  if (status === 429) {
    return "Demasiados intentos. Espera un momento antes de volver a intentarlo.";
  }

  if (status === 400 || status === 401) {
    return "El código es incorrecto o expiró. Solicita uno nuevo e inténtalo nuevamente.";
  }

  return "No se pudo completar la solicitud. Inténtalo nuevamente.";
}
