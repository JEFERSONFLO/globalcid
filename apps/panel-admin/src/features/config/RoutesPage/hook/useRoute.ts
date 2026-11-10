import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRoute,
  getRadius,
  routesAll,
  statusRoute,
  updateRadius,
  updateRoute,
  type CreateRoutesDto,
  type RadiusResponse,
  type RouteFilters,
  type RouteResponse,
  type ToggleRouteStatusDto,
  type UpdateRadiusDto,
  type UpdateRouteDto
} from "../service/route.service";

export const useCreateRoute = () => {
  return useMutation({
    mutationFn: (data: CreateRoutesDto) => createRoute(data),
  });
};

export const useUpdateRoute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRouteDto }) =>
      updateRoute(data, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["Routes"] });
    },
  });
};

export const useStatusRoute = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ToggleRouteStatusDto }) =>
      statusRoute(data, id),
  });
};

export const useRoutesAll = (page: number, limit: number, filters: RouteFilters = {}) => {
  return useQuery<RouteResponse>({
    queryKey: ["Routes", page, limit, filters],
    queryFn: () => routesAll(page, limit, filters),
    staleTime: 10 * 60 * 1000,
    retry: 2,
  });
};



export const useUpdateRadius = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateRadiusDto) => updateRadius(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["radius"] });
    },
  });
};

export const useGetRadius = () => {
  return useQuery<RadiusResponse>({
    queryKey: ["radius"],
    queryFn: getRadius,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  })
}
