import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ClientDto, ClientResponse, ClientsPageResponse, DaraCardsResponse } from "../interfaces/client.interface";
import { createClients, deleteClients, fetchClients, fetchDataCards, updateClients } from "../services/clients.service";

export const useClients = (page: number, limit: number) => {
  return useQuery<ClientsPageResponse>({
    queryKey: ["clients", page, limit],
    queryFn: () => fetchClients(page, limit),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useCreateClients = () => {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, ClientDto>({
    mutationFn: (data: ClientDto) => createClients(data),
    onSuccess: () => {

      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (error: Error) => {
      console.error("Error creando cliente:", error.message);
    },
  });
};

export const useUpdateClients = () => {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, string>({
    mutationFn: (id: string) => updateClients(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (error) => {
      console.error("Error actualizando cliente:", error.message);
    },
  });
};

export const useDeleteClients = () => {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, string>({
    mutationFn: (id: string) => deleteClients(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (error) => {
      console.error("Error eliminando cliente:", error.message);
    },
  });
};

export const useClientsDataCards = () => {
  return useQuery<DaraCardsResponse>({
    queryKey: ["clients-data-cards"],
    queryFn: fetchDataCards,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};