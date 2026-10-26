// src/features/auth/hooks/useValidateCode.ts
import { useState } from "react";
import Toast from "react-native-toast-message";
import { validateRecoverPassword } from "../service/authService";
import { ValidateRecoverPasswordDto } from "../types/recoverPassword";

export const useValidateCode = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleValidate = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const data: ValidateRecoverPasswordDto = { code };
      const response = await validateRecoverPassword(data);
      const message = response?.message;
      Toast.show({
        type: "success",
        text1: "Exitoso",
        text2: `${message}`,
      });
      return response;
    } catch (err: any) {
      setError(err.message);
      Toast.show({
        type: "error",
        text1: "Código no válido",
        text2: err.message,
        position: "top",
      });
    } finally {
      setLoading(false);
    }
  };

  return { handleValidate, loading, error };
};
