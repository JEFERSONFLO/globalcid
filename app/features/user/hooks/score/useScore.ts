import { getScoreSummary } from "@/features/user/service/score/scoreService";
import { useQuery } from "@tanstack/react-query";

export const scoreQueryKey = ["user", "score"] as const;

export function useScore() {
  const query = useQuery({
    queryKey: scoreQueryKey,
    queryFn: getScoreSummary,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  return {
    score: query.data?.currentScore ?? null,
    loading: query.isLoading,
    errorMessage: query.error?.message ?? "",
    fetchScore: async () => {
      await query.refetch();
    },
  };
}
