import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MyCashiersResponse } from "../interface/caja.interface";
import {
  addProduct,
  facturaReservation,
  fetchBusById,
  fetchBuses,
  fetchMyCashiers,
  getComprobante,
  loginfact,
  methodPayment,
  validateSessionfact,
  type ValidateSessionResponse,
} from "../services/caja.service";
import type { BusResponse } from "../interface/bus.interface";
import type { BusAvailabilityResponse } from "../interface/busAvailability";
import type { MethodPaymentResponse } from "../interface/method.payment";
import type { LoginFact } from "../interface/login.interface";
import type { PostventaReservation } from "../interface/post.interface";
import type { AddProduct } from "../interface/producto.interface";

export const useMyCashiers = () => {
  return useQuery<MyCashiersResponse[]>({
    queryKey: ["mycashiers"],
    queryFn: fetchMyCashiers,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useBuses = (date?: string, routeId?: string) => {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery<
    BusResponse[]
  >({
    queryKey: ["buses", date, routeId],
    queryFn: () => fetchBuses(date!, routeId!),
    enabled: !!date && !!routeId,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  return {
    data: data ?? [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  };
};

export const useByIdBuses = (id: string) => {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useQuery<BusAvailabilityResponse>({
      queryKey: ["bus", id],
      queryFn: () => fetchBusById(id),
      enabled: !!id,
      staleTime: 1000 * 60 * 5,
      retry: 1,
    });

  return {
    data: data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  };
};
export const useAddProduct = () => {
  return useMutation({
    mutationFn: (data: AddProduct) =>
      addProduct(data),
  });
};

export const useFacturaReservation = () => {
  return useMutation({
    mutationFn: (data: PostventaReservation) =>
      facturaReservation(data),
  });
};
export const useMethodPayment = () => {
  return useQuery<MethodPaymentResponse>({
    queryKey: ["methodpayment"],
    queryFn: methodPayment,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useLoginFact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginFact) => loginfact(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["validateSessionfact"],
      });
    },
  });
};


export const useValidateSessionFact = () => {
  return useQuery<ValidateSessionResponse>({
    queryKey: ["validateSessionfact"],
    queryFn: validateSessionfact,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

export const useGetComprobante = () => {
  return useMutation({
    mutationFn: (url: string) => getComprobante(url),
  });
};