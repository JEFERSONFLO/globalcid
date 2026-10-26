import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TerminalDTO, TerminalStatusFilter, UpdateTerminalDTO } from "../interfaces/Terminal.interface";
import {
  changeTerminalStatus,
  createTerminal,
  deleteTerminal,
  fetchTerminales,
  ubigeos,
  updateTerminal,
} from "../services/Terminal.service";
import type { UbigeResponse } from "../interfaces/ubigeos.interface";

export const useTerminals = (page: number, limit: number, status?: TerminalStatusFilter) => {
  return useQuery({
    queryKey: ["terminals", page, limit, status ?? "VISIBLE"],
    queryFn: () => fetchTerminales(page, limit, status),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};
export const useUbigeo = () => {
  return useQuery<UbigeResponse>({
    queryKey: ["ubigeo"],
    queryFn: ubigeos,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useCreateTerminal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TerminalDTO) => createTerminal(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["terminals"] });
    },
    onError: (error) => {
      console.error("Error useCreateTerminal:", error);
    },
  });
};

export const useUpdateTerminal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTerminalDTO }) =>
      updateTerminal(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["terminals"] });
    },
    onError: (error) => {
      console.error("Error useUpdateTerminal:", error);
    },
  });
};
export const useDeleteTerminal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTerminal(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["terminals"] });
    },
    onError: (error) => {
      console.error("Error useDeleteTerminal:", error);
    },
  });
};

export const useChangeTerminalStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'INACTIVE' }) =>
      changeTerminalStatus(id, status),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['terminals'] }); },
  });
};
