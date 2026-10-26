// hooks/useGoogleLogin.ts
import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";

import { useProvidersReset } from "@/context/context/useProvidersReset";
import { useAvailableVehicles } from "@/features/home/hooks/useAvailableVehicles";
import { Me } from "@/features/user/service/UserService";
import { UserMeResponse } from "@/features/user/types/user.dto";
import { saveDataDriver } from "@/services/asyncStorageService";
import { createUserTable, saveUser } from "@/services/sqlite/sqliteService";
import { GoogleLogin } from "../service/authGoogle.service";
import { GoogleDto } from "../types/authGoogle.dto";
import { useSession } from "@/context/SessionProvider";
import { persistValidatedSession } from "../utils/persistValidatedSession";

export function useGoogleLoginToken() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { refresh: refreshVehicles } = useAvailableVehicles();
  const resetProviders = useProvidersReset();
  const { refetch: refetchSession } = useSession();
  const handleGoogleLogin = async (data: GoogleDto) => {
    try {
      setLoading(true);
      setErrorMessage("");
      const response = await GoogleLogin(data);

      if (!response?.access_token) {
        throw new Error("El servidor no devolvió una sesión válida");
      }
      await persistValidatedSession(response.access_token, refetchSession);
      if (response?.driver) {
        const isDriver = response.driver.is_driver;
        const status = response.driver.status;
        await saveDataDriver(isDriver, status);
      }

      // 🧩 EJECUTAMOS la carga del usuario al completar el login
      await loadAndSaveUserData();

      // 🔁 Reiniciamos providers y refrescamos vehículos
      resetProviders();
      refreshVehicles();
      router.replace('/initialscreen');
      return response;
    } catch (error: any) {
      const message = error.message || "Error desconocido";
      setErrorMessage(message);

      Toast.show({
        type: "error",
        text1: "Error de inicio de sesión con Google",
        text2: message,
        position: "top",
      });

      return null;
    } finally {
      setLoading(false);
    }
  };
  // 🔧 Función auxiliar para inicializar la data del usuario (como en useUserMe)
  const loadAndSaveUserData = async () => {
    try {
      await createUserTable();

      // 1️⃣ Si hay datos locales, los conservamos (opcional)
      // 2️⃣ Refrescamos desde la API
      const response: UserMeResponse = await Me();

      // 3️⃣ Guardamos/actualizamos en SQLite (siempre con id = 1)
      await saveUser(response);

    } catch (err) {
      console.error("❌ Error al inicializar datos del usuario:", err);
    }
  };

  return {
    handleGoogleLogin,
    loading,
    errorMessage,
  };
}
