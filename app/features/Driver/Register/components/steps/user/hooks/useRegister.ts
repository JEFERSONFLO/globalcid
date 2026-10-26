import { useState } from "react";
import Toast from "react-native-toast-message";


import { RegisterDto } from "../types/register.dto";
import { regiter } from "../services/authService";

export function useRegister() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /*   const { handleLogin, loading: loginLoading } = useLogin(); */
  const register = async (data: RegisterDto) => {
    try {
      setLoading(true);
      const result = await regiter(data);

      const message = result?.message;
      Toast.show({
        type: "success",
        text1: "Exitoso",
        text2: `${message}`,
      });

      /* if (result) {
        await handleLogin({
          email: data.email,
          password: data.password,
        });
      } */

      return result;
    } catch (error: any) {
      setErrorMessage(error.message);
      Toast.show({
        type: "error",
        text1: "Error de inicio de sesión",
        text2: errorMessage,
        position: "top",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { register, loading: loading, errorMessage };
}
