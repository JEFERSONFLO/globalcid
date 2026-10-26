import { deleteUser } from "@/services/sqlite/sqliteService";
import { deleteToken } from "@/services/asyncStorageService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback } from "react";

/**
 * Limpia los datos locales del usuario sin decidir navegación.
 */
export function useClearUserData() {
    const clearUserData = useCallback(async () => {
        try {
            await deleteUser();
        } catch (error) {
            console.error("Error eliminando el usuario local:", error);
        }

        await Promise.allSettled([
            deleteToken(),
            AsyncStorage.multiRemove(["isDriver", "status", "isDriverMode"]),
        ]);
    }, []);

    return clearUserData;
}
