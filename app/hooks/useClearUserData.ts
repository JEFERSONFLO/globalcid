import { clearChatCache, deleteUser } from "@/services/sqlite/sqliteService";
import { deleteToken } from "@/services/asyncStorageService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

/**
 * Limpia los datos locales del usuario sin decidir navegación.
 */
export function useClearUserData() {
  const queryClient = useQueryClient();
  const clearUserData = useCallback(async () => {
    try {
      await Promise.all([deleteUser(), clearChatCache()]);
    } catch (error) {
      console.error("Error eliminando los datos locales:", error);
    }

    queryClient.removeQueries({ queryKey: ["chat-messages"] });

    await Promise.allSettled([
      deleteToken(),
      AsyncStorage.multiRemove(["isDriver", "status", "isDriverMode"]),
    ]);
  }, [queryClient]);

  return clearUserData;
}
