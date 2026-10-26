type ApiErrorShape = { message?: string | string[] };

export function getDriverRegistrationError(error: unknown, fallback: string): Error {
  if (error instanceof Error && !("response" in error) && !("request" in error)) return error;
  if (error && typeof error === "object") {
    const requestError = error as { response?: { data?: ApiErrorShape }; request?: unknown; message?: string };
    const apiMessage = requestError.response?.data?.message;
    if (Array.isArray(apiMessage) && apiMessage.length) return new Error(apiMessage.join("; "));
    if (typeof apiMessage === "string" && apiMessage.trim()) return new Error(apiMessage);
    if (requestError.request) return new Error("No se pudo conectar con el servidor. Verifica tu conexión.");
    if (requestError.message) return new Error(requestError.message);
  }
  return new Error(fallback);
}
