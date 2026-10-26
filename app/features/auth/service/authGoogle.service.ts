import { api } from "@/services/axiosInstance";
import { GoogleDto } from "../types/authGoogle.dto";
import { getAuthErrorMessage } from "../utils/authError";

export const GoogleLogin = async (data: GoogleDto) => {
  try {
    const response = await api.post("/auth/google-login", data);
    return response.data;
  } catch (error: unknown) {
    throw new Error(
      getAuthErrorMessage(error, "No se pudo iniciar sesión con Google"),
    );
  }
};
