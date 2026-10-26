// src/hooks/usePoints.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { GetPoint, Assignpoint } from "../service/routes.service";

import { AssignPointDto, Points } from "../types/routes.type";

// Hook: obtiene los puntos de una ruta
export function useGetPoints(routeId?: string) {
  return useQuery<Points>({
    queryKey: ["points", routeId],
    queryFn: () => {
      if (!routeId) throw new Error("routeId requerido");
      return GetPoint(routeId);
    },
    enabled: !!routeId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useAssignPoint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AssignPointDto) => Assignpoint(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["points", variables.id] });
    },
  });
}
