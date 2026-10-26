import { useAvailableVehicles } from "@/features/home/hooks/useAvailableVehicles";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { scoreQueryKey } from "@/features/user/hooks/score/useScore";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { settleHomeRefresh } from "./homeRefresh";

export function useHomeRefresh() {
  const [refreshing, setRefreshing] = useState(false);
  const { refetch: refetchUser } = useUserMe();
  const { refresh: refreshVehicles } = useAvailableVehicles();
  const queryClient = useQueryClient();

  const refreshHome = useCallback(async () => {
    setRefreshing(true);
    try {
      await settleHomeRefresh([
        refetchUser,
        () => queryClient.refetchQueries({ queryKey: scoreQueryKey }),
        () => queryClient.refetchQueries({ queryKey: ["routes", "QUICK"] }),
        () => queryClient.refetchQueries({ queryKey: ["routes", "RESERVED"] }),
        refreshVehicles,
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, refetchUser, refreshVehicles]);

  return { refreshing, refreshHome };
}
