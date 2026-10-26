import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import type {
  AssignServiceData,
  EditBusDto,
  RoutesResponse,
  ServicesData,
  VehicleFormData,
} from "../types/Route.type";
import {
  AcctionBus,
  ChangeBusStatus,
  AssignService,
  CreateBuses,
  CreateService,
  DeleteBussService,
  FetchBuses,
  ListRoutes,
  ListService,
  UpdateBuss,
  type ListServiceResponse,
} from "../services/buses.service";
import { FetchSeats } from "../services/busSeats.service";

export const useBuses = (page: number, limit: number, routeId?: string, enabled = true) => {
  return useQuery({
    queryKey: ["buses", page, limit, routeId],
    queryFn: () => FetchBuses(page, limit, routeId),
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  })
};

export const useRoutes = (type: string) => {
  return useQuery<RoutesResponse[]>({
    queryKey: ["routes", type],
    queryFn: () => ListRoutes(type),
    enabled: !!type,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};

export const useSeats = (busId: string) => {
  return useQuery({
    queryKey: ["seats", busId],
    queryFn: () => FetchSeats(busId),
    enabled: !!busId,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};
export const useCreateBus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: VehicleFormData) => CreateBuses(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
    onError: (error) => {
      console.error("Error useCreateBus:", error);
    },
  });
};

export const useAssignService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AssignServiceData) => AssignService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
    onError: (error) => {
      console.error("Error useAssignService:", error);
    },
  });
};
export const useServices = () => {
  return useQuery<ListServiceResponse[]>({
    queryKey: ["services"],
    queryFn: ListService,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};

export const useCreateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ServicesData) => CreateService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (error) => {
      console.error("Error useAssignService:", error);
    },
  });
};

export const useUpdateBuss = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: EditBusDto }) =>
      UpdateBuss(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
    },
    onError: (error) => {
      console.error("Error useUpdateBuss:", error);
    },
  });
};
export const useDeleteBusService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, busId }: { serviceId: string; busId: string }) =>
      DeleteBussService(serviceId, busId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (error) => {
      console.error("Error useDeleteBusService:", error);
    },
  });
};
export const useSetBusStatus = (setSnackbar?: (message: {
  open: boolean;
  message: string;
  severity: 'success' | 'error';
}) => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' }) =>
      ChangeBusStatus(id, status),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['buses'] });
      setSnackbar?.({ open: true, message: data?.message ?? 'Estado actualizado', severity: 'success' });
    },
    onError: (error: unknown) => {
      const httpError = isAxiosError<{ message?: string | string[] }>(error) ? error : null;
      const serverMessage = httpError?.response?.data?.message;
      const message = typeof serverMessage === 'string' && serverMessage.trim()
        ? serverMessage
        : Array.isArray(serverMessage) && serverMessage.length
          ? serverMessage.join('. ')
          : httpError?.response?.status === 409
            ? 'No se pudo cambiar el estado. Revisa los viajes futuros, las reservas y actualiza la lista.'
            : 'No se pudo actualizar el estado del bus. Intenta nuevamente.';
      if (httpError?.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ['buses'] });
      }
      setSnackbar?.({ open: true, message, severity: 'error' });
    },
  });
};

export const useAcctionBus = (setSnackbar?: any) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      AcctionBus(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["buses"] });
      setSnackbar?.({
        open: true,
        message: data?.message ?? "Bus actualizado correctamente",
        severity: "success",
      });
    },
    onError: (error: any) => {
      setSnackbar?.({
        open: true,
        message: error?.message ?? "Error al actualizar Bus",
        severity: "error",
      });
    },
  });
};
