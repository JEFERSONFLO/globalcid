import type { LoginInterface } from "../interfaces/LoginInterface";

export const LOGIN_VERIFICATION_NOTICE =
  "Tu contraseña fue validada. Debido a varios intentos fallidos, revisa tu correo e ingresa el código para completar el acceso.";

export function getLoginFormVisibility(verificationRequired: boolean) {
  return {
    showCredentials: !verificationRequired,
    showVerification: verificationRequired,
  };
}

export type LoginErrorCode =
  | "INVALID_CREDENTIALS"
  | "LOGIN_VERIFICATION_REQUIRED"
  | "INVALID_VERIFICATION_CODE"
  | "RATE_LIMITED"
  | "UNKNOWN";

export interface LoginError {
  code: LoginErrorCode;
  message: string;
  status?: number;
}

interface ErrorResponse {
  status?: number;
  data?: {
    code?: string;
  };
}

export function buildLoginPayload(data: LoginInterface): LoginInterface {
  const payload: LoginInterface = {
    email: data.email,
    password: data.password,
    remember_session: data.remember_session,
  };

  if (data.verification_code) {
    payload.verification_code = data.verification_code;
  }

  return payload;
}

export function getLoginError(error: unknown): LoginError {
  const response =
    typeof error === "object" && error !== null && "response" in error
      ? (error as { response?: ErrorResponse }).response
      : undefined;
  const status = response?.status;
  const code = response?.data?.code;

  if (code === "LOGIN_VERIFICATION_REQUIRED") {
    return {
      code,
      message: "Se requiere el código enviado a tu correo.",
      status,
    };
  }

  if (code === "INVALID_VERIFICATION_CODE") {
    return {
      code,
      message: "El código es incorrecto o expiró.",
      status,
    };
  }

  if (code === "INVALID_CREDENTIALS") {
    return {
      code,
      message: "Correo o contraseña incorrectos.",
      status,
    };
  }

  if (status === 429) {
    return {
      code: "RATE_LIMITED",
      message:
        "Demasiados intentos. Espera un momento antes de volver a intentarlo.",
      status,
    };
  }

  return {
    code: "UNKNOWN",
    message: "No se pudo iniciar sesión. Inténtalo nuevamente.",
    status,
  };
}
