export function handleApiError(error: unknown): never {
  if (error && typeof error === "object" && "response" in error) {
    const apiError = (error as any).response?.data;
    throw new Error(apiError?.message || "Error desconocido del servidor");
  }

  // Otros casos de error no HTTP
  throw new Error("Error inesperado");
}
