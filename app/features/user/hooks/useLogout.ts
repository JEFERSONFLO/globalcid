import { useClearUserData } from "@/hooks/useClearUserData";
import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";
import { logout } from "../service/UserService";
import { useProvidersReset } from "@/context/context/useProvidersReset";
import { useQueryClient } from "@tanstack/react-query";
import { getLogoutFeedback } from "@/features/auth/utils/logoutFeedback";

export function useLogout() {
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const clearUserData = useClearUserData();
  const resetProviders = useProvidersReset();
  const queryClient = useQueryClient();

  const postLogout = async () => {
    if (loading) return;
    setLoading(true);
    setErrorMessage("");
    let serverClosed = false;

    try {
      await logout();
      serverClosed = true;
    } catch (error: any) {
      setErrorMessage(error.message || "Error al cerrar sesión");
    } finally {
      await clearUserData();
      queryClient.clear();
      resetProviders();
      router.replace("/login");
      Toast.show(getLogoutFeedback(serverClosed));
      setLoading(false);
    }
  };

  return { postLogout, loading, errorMessage };
}
