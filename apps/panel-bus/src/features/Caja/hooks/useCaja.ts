import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
    CajaResponse,
    CreateCaja,
    UpdateCaja,
} from "../interfaces/caja.interface";
import {
    fetchCaja,
    createCaja,
    updateCaja,
    deleteCaja,
} from "../services/caja.service";


export const useCaja = (page: number, limit: number) => {
    return useQuery({
        queryKey: ["caja", page, limit],
        queryFn: () => fetchCaja(page, limit),
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useCreateCaja = () => {
    const queryClient = useQueryClient();

    return useMutation<CajaResponse, Error, CreateCaja>({
        mutationFn: (data) => createCaja(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["caja"] });
        },
    });
};


export const useUpdateCaja = () => {
    const queryClient = useQueryClient();

    return useMutation<
        CajaResponse,
        Error,
        { id: string; data: UpdateCaja }
    >({
        mutationFn: ({ id, data }) => updateCaja(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["caja"] });
        },
    });
};

export const useDeleteCaja = () => {
    const queryClient = useQueryClient();

    return useMutation<CajaResponse, Error, string>({
        mutationFn: (id) => deleteCaja(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["caja"] });
        },
    });
};