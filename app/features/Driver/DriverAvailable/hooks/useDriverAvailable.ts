import { useQuery } from "@tanstack/react-query";
import { DriverService } from "../services/DriverService";

export function useVehicles(
  limit: number = 1000,
  offset: number = 0,
  routerId: string = ""
) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["vehicles", limit, offset, routerId],
    queryFn: () => DriverService({ limit, offset, routerId }),
  });

  return {
    vehicles: data ?? [],
    loading: isLoading,
    errorMessage: error instanceof Error ? error.message : "",
    refresh: refetch,
  };
}
