import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreateAvailables, DeleteAvailable, FetchBusAvailable, UpdateAvailable } from "../services/available.service";
import type { BusAvailabilityResponse, CreateAvailable, UpdateAvailables } from "../interfaces/Available.interface";


export const useBusAvailable = (page: number,
    limit: number,) => {
    return useQuery<BusAvailabilityResponse>({
        queryKey: ["availables", page, limit],
        queryFn: () => FetchBusAvailable(page, limit),
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};
export const useCreateAvailable = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateAvailable) => CreateAvailables(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["availables"] });
        },
        onError: (error) => {
            console.error("Error useCreateBus:", error);
        },
    });
};


export const useUpdateAvailable = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateAvailables }) =>
            UpdateAvailable(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["availables"] });
        },
        onError: (error) => {
            console.error("Error useUpdateAvailable:", error);
        },
    });
};

export const useDeleteAvailable = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => DeleteAvailable(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["availables"] });
        },
        onError: (error) => {
            console.error("Error useDeleteAvailable:", error);
        },
    });
};