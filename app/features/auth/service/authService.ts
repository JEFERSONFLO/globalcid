import { ValidateTokenResponse } from "@/features/user/types/auth";
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";
import { LoginDto } from "../types/auth.dto";
import {
  RecoverPasswordDto,
  ResetPassword,
  ValidateRecoverPasswordDto,
} from "../types/recoverPassword";
import { RegisterDto } from "../types/register.dto";
import { getAuthErrorMessage } from "../utils/authError";

export const login = async (data: LoginDto) => {
  try {
    const response = await api.post("/login", data);
    return response.data;
  } catch (error: unknown) {
    throw new Error(
      getAuthErrorMessage(error, "No se pudo iniciar sesión"),
    );
  }
};

export const regiter = async (data: RegisterDto) => {
  try {
    const response = await api.post("/auth/register", data);
    return response.data;
  } catch (error: unknown) {
    throw new Error(
      getAuthErrorMessage(error, "No se pudo completar el registro"),
    );
  }
};
export const recoverPassword = async (data: RecoverPasswordDto) => {
  try {
    const response = await api.post("/recover-password", data);
    return response.data;
  } catch (error: unknown) {
    throw new Error(
      getAuthErrorMessage(
        error,
        "No se pudo solicitar la recuperación de contraseña",
      ),
    );
  }
};
export const validateRecoverPassword = async (
  data: ValidateRecoverPasswordDto
) => {
  try {
    const response = await api.post("/recover-password/validate/code", data);
    return response.data;
  } catch (error: unknown) {
    throw new Error(
      getAuthErrorMessage(error, "No se pudo validar el código"),
    );
  }
};
export const resetPassword = async (data: ResetPassword) => {
  try {
    const response = await api.post("/recover-password/reset-password", data);
    return response.data;
  } catch (error: unknown) {
    throw new Error(
      getAuthErrorMessage(error, "No se pudo cambiar la contraseña"),
    );
  }
};

export const ValidateToken = async (): Promise<ValidateTokenResponse> => {
  try {
    const response = await api.post<ValidateTokenResponse>(
      "/logout/validate-token-auth"
    );
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};

export const checkSession = async () => {
  const token = await getToken();
  if (!token) {
    return { valid: false, reason: "missing_token" as const };
  }

  try {
    const response = await api.get("/login/check-session");
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        valid: false,
        reason: "unauthorized" as const,
        message:
          error?.response?.data?.message ||
          "La sesión no es válida o expiró",
      };
    }
    throw error;
  }
};
