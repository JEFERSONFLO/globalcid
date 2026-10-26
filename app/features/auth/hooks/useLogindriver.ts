import { useProvidersReset } from "@/context/context/useProvidersReset";
import { useAvailableVehicles } from "@/features/home/hooks/useAvailableVehicles";
import { saveDataDriver } from "@/services/asyncStorageService";
import * as Device from "expo-device";
import { router } from "expo-router";
import { useState } from "react";
import { login } from "../service/authService";
import { LoginDto } from "../types/auth.dto";

// ✅ Importamos funciones del módulo useUserMe
import { Me } from "@/features/user/service/UserService";
import { UserMeResponse } from "@/features/user/types/user.dto";
import {
  createUserTable,
  saveUser,
} from "@/services/sqlite/sqliteService";
import { Platform } from "react-native";
import { useDeviceInfo } from "./useDevice";
import { useSession } from "@/context/SessionProvider";
import { persistValidatedSession } from "../utils/persistValidatedSession";
import { buildAuthDeviceInfo } from "../utils/deviceInfo";

export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { refresh: refreshVehicles } = useAvailableVehicles();
  const resetProviders = useProvidersReset();
  const { mutateAsync: sendDeviceInfo } = useDeviceInfo();
  const { refetch: refetchSession } = useSession();

  const handleLogin = async (data: LoginDto) => {
    try {
      setLoading(true);
      setErrorMessage("");
      const response = await login(data);

      if (!response?.access_token) {
        throw new Error("El servidor no devolvió una sesión válida");
      }
      await persistValidatedSession(response.access_token, refetchSession);

      if (response?.driver) {
        const isDriver = response.driver.is_driver;
        const status = response.driver.status;
        await saveDataDriver(isDriver, status);
      }
      const deviceData = buildAuthDeviceInfo({
        brand: Device.brand,
        modelName: Device.modelName,
        osName: Platform.OS,
        osVersion: Device.osVersion,
      });

      try {
        await sendDeviceInfo(deviceData);
        console.log("✅ Información del dispositivo enviada:", deviceData);
      } catch (err) {
        console.warn("Error al enviar info del dispositivo:", err);
      }
      // 🧩 EJECUTAMOS la carga del usuario al completar el login
      await loadAndSaveUserData();

      // 🔁 Reiniciamos providers y refrescamos vehículos
      resetProviders();
      refreshVehicles();

      // ✅ Navegamos solo después de que todo esté listo
      router.push("/register/driver-account/registerAccountDriver");

      return response;
    } catch (error: any) {
      setErrorMessage(error.message);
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
    handleLogin,
    loading,
    errorMessage,
  };
}
