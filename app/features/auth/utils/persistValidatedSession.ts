import {
  deleteToken,
  saveToken,
} from "@/services/asyncStorageService";

type RefetchSession = () => Promise<unknown>;

export async function persistValidatedSession(
  token: string,
  refetchSession: RefetchSession,
) {
  await saveToken(token);

  try {
    const result = (await refetchSession()) as {
      data?: { valid?: boolean };
    };
    if (!result.data?.valid) {
      throw new Error("La sesión creada no pudo ser validada");
    }
  } catch {
    try {
      await deleteToken();
    } catch {
      // El servidor igualmente rechazó o no pudo confirmar esta sesión.
    }
    throw new Error("No se pudo validar la sesión. Inténtalo nuevamente.");
  }
}
