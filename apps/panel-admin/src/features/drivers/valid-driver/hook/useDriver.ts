import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Driver } from "../types/driver.type";
import type {
  DriverListFilters,
  DriverListResponse,
} from "../contracts/driver-list.contract";
import {
  fetchDriver,
  fetchDriverById,
  validDocument,
  validFace,
  validGeneral,
  validPhoto,
} from "../services/Driver.service";
import type {
  ValidDriver,
  ValidDriverGeneral,
} from "../types/valid.driver.type";

export const useDriver = (filters: DriverListFilters) => {
  return useQuery<DriverListResponse>({
    queryKey: ["drivers", filters],
    queryFn: () => fetchDriver(filters),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useDriverById = (id: string) => {
  return useQuery<Driver>({
    queryKey: ["driver", id],
    queryFn: () => fetchDriverById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};
export const useValidGeneral = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ValidDriverGeneral) => validGeneral(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["driver"] });
    },

  });
};

export const useValidDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ValidDriver) => validDocument(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver"] });
    },
  });
};
export const useValidFace = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ValidDriver) => validFace(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver"] });
    },
  });
};

export const useValidPhoto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ValidDriver) => validPhoto(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver"] });
    },
  });
};

