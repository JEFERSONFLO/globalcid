import { useQuery } from "@tanstack/react-query";
import { HistoryItem } from "../interface/history.interface";
import { HistoryFilters, HistoryService } from "../service/history.service";

export function useHistory(filters?: HistoryFilters) {
  const query = useQuery<HistoryItem[]>({
    queryKey: ["history-my-trips", filters],
    queryFn: () => HistoryService(filters),
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 1,
  });

  return {
    history: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    isFetching: query.isFetching,
  };
}
