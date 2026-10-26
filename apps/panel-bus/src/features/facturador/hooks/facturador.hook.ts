import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  DataFacturador,
  ValidationResponse,
} from "../types/facturador.type";
import {
  Emisor,
  IssueVoucher,
  newKey,
  PostProvisor,
  UpdateEmisor,
  ValidationFac,
} from "../services/facturador.service";
import type { EmisorResponse } from "../types/emisor.type";
import type { UpdateDtoEmisor } from "../types/update.type";
import type { IssueVoucherData } from "../types/issuVoucher.type";

export const usePostProvisor = () => {
  return useMutation({
    mutationFn: (data: DataFacturador) => PostProvisor(data),
  });
};

export const useValidation = () => {
  return useQuery<ValidationResponse>({
    queryKey: ["validationFacInter"],
    queryFn: ValidationFac,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useEmisor = () => {
  return useQuery<EmisorResponse>({
    queryKey: ["emisor"],
    queryFn: Emisor,
    staleTime: 1000 * 60 * 5,
  });
};

export const useNewKey = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: newKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["emisor"] });
    },
  });
};
export const useUpdateEmisor = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, UpdateDtoEmisor>({
    mutationFn: (data) => UpdateEmisor(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["emisor"] });
    },
  });
};

export const useIssueVoucher = () => {
  return useMutation({
    mutationFn: (data: IssueVoucherData) => IssueVoucher(data),
  });
};
