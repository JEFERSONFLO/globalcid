type HttpErrorLike = {
  request?: unknown;
  response?: {
    data?: {
      message?: unknown;
    };
  };
};

export function getAuthErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!error || typeof error !== "object") {
    return fallback;
  }

  const httpError = error as HttpErrorLike;
  const message = httpError.response?.data?.message;

  if (typeof message === "string" && message.trim()) {
    return message.trim();
  }

  if (!httpError.response && httpError.request) {
    return "No se pudo conectar con el servidor";
  }

  return fallback;
}
