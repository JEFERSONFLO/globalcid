export type LogoutFeedback =
  | {
      type: "success";
      text1: string;
    }
  | {
      type: "info";
      text1: string;
      text2: string;
    };

export function getLogoutFeedback(
  serverClosed: boolean,
): LogoutFeedback {
  if (serverClosed) {
    return {
      type: "success",
      text1: "Sesión cerrada correctamente",
    };
  }

  return {
    type: "info",
    text1: "Sesión cerrada en este dispositivo",
    text2: "No se pudo confirmar el cierre con el servidor.",
  };
}
