import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";
import { recoverPassword } from "../service/authService";
import { RecoverPasswordDto } from "../types/recoverPassword";

export const useRecoverPassword = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRecover = async (data: RecoverPasswordDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await recoverPassword(data);
      const message = response?.message;
      Toast.show({
        type: "success",
        text1: "Exitoso",
        text2: `${message}`,
      });
      router.push("/validate-code");
      return response;
    } catch (err: any) {
      setError(err.message);
      Toast.show({
        type: "error",
        text1: "No se pudo recuperar la contraseña",
        text2: err.message,
        position: "top",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { handleRecover, loading, error };
};
