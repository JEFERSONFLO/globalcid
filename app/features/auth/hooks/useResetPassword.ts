// src/features/auth/hooks/useResetPassword.ts
import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";
import { resetPassword } from "../service/authService";
import { ResetPassword } from "../types/recoverPassword";

export const useResetPassword = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async (
    code: string,
    password: string
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const payload: ResetPassword = { code, password };
      const response = await resetPassword(payload);
      const message = response?.message;
      Toast.show({
        type: "success",
        text1: "Exitoso",
        text2: `${message}`,
      });
      router.push("/login");
      return response;
    } catch (err: any) {
      setError(err.message);
      Toast.show({
        type: "error",
        text1: "No se pudo cambiar la contraseña",
        text2: err.message,
        position: "top",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { handleReset, loading, error };
};
