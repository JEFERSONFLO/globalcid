import { useQuery } from "@tanstack/react-query";
import { DriverDetails } from "../services/driver.service";
import { DriverDetail } from "../types/DriverDetailType";

export function useDriver(id: string) {
  const {
    data: driver,
    isLoading: loading,
    error,
    refetch,
  } = useQuery<DriverDetail>({
    queryKey: ["driver", id],
    queryFn: () => DriverDetails(id),
    enabled: !!id,
  });

  return {
    driver: driver ?? null,
    loading,
    errorMessage: error instanceof Error ? error.message : "",
    refetch,
  };
}
