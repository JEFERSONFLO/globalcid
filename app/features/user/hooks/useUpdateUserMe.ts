import { useState } from "react";
import Toast from "react-native-toast-message";
import { updateUserMe } from "../service/UserService";
import { UseDataUpdate } from "../types/user.update.dto";
import { useUserMe } from "./useUserMe";

export function useUpdateUserMe() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);
  const { refetch, source } = useUserMe();
  const mutate = async (updateData: UseDataUpdate) => {
    setLoading(true);
    setError(null);
    try {
      const result = await updateUserMe(updateData);
      // El servicio heredado puede devolver undefined tras un error HTTP.
      // No mostrar un mensaje de éxito si la API no confirmó el guardado.
      if (result == null) {
        throw new Error("No se pudo guardar el cambio. Verifica tu conexión e inténtalo de nuevo.");
      }
      setData(result);
      Toast.show({
        type: "success",
        text1: "Datos actualizados correctamente",
        text2: "Tu perfil se ha guardado con éxito.",
      });
      await refetch();
      return result;
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    mutate,
    loading,
    error,
    data,
  };
}
