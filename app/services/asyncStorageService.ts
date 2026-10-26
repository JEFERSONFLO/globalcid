import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const AUTH_TOKEN_KEY = "auth.accessToken.v1";
const LEGACY_TOKEN_KEY = "userToken";
const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export const saveToken = async (token: string) => {
  const secureStoreAvailable = await SecureStore.isAvailableAsync();
  if (!secureStoreAvailable) {
    throw new Error("El almacenamiento seguro no está disponible");
  }

  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token, SECURE_STORE_OPTIONS);
  await AsyncStorage.removeItem(LEGACY_TOKEN_KEY);
};

export const deleteToken = async () => {
  const results = await Promise.allSettled([
    SecureStore.deleteItemAsync(AUTH_TOKEN_KEY),
    AsyncStorage.removeItem(LEGACY_TOKEN_KEY),
  ]);

  if (results.some((result) => result.status === "rejected")) {
    throw new Error("No se pudo eliminar completamente el token local");
  }
};

export const saveDataDriver = async (isDriver?: boolean, status?: string) => {
  try {
    if (typeof isDriver !== 'undefined') {
      await AsyncStorage.setItem("isDriver", JSON.stringify(isDriver)); // guarda como string "true"/"false"
    }

    if (status) {
      await AsyncStorage.setItem("status", status);
    }

  } catch {
    throw new Error("No se pudieron guardar los datos locales del conductor");
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    const secureToken = await SecureStore.getItemAsync(
      AUTH_TOKEN_KEY,
      SECURE_STORE_OPTIONS,
    );
    if (secureToken) {
      return secureToken;
    }

    // Migración única para sesiones creadas antes de usar SecureStore.
    const legacyToken = await AsyncStorage.getItem(LEGACY_TOKEN_KEY);
    if (!legacyToken) {
      return null;
    }

    await saveToken(legacyToken);
    return legacyToken;
  } catch {
    return null;
  }
};


export const getDriver = async (): Promise<{ isDriver: string | null; status: string | null } | null> => {
  try {
    const isDriver = await AsyncStorage.getItem("isDriver");
    const status = await AsyncStorage.getItem("status");

    return { isDriver, status };
  } catch {
    return null;
  }
};
