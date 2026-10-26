import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CashiersResponse } from "../interfaces/cashiers.interface";
import { assignedCash, assignedTerminal, fetchCashiers, fetchCashiersById, updateAssignedTerminal } from "../services/cashiers.service";


export const useCashiers = () => {
    return useQuery<CashiersResponse[]>({
        queryKey: ["cashier"],
        queryFn: fetchCashiers,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
export const useCashiersById = (id: string) => {
    return useQuery<CashiersResponse>({
        queryKey: ['cashier', id],
        queryFn: () => fetchCashiersById(id),
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};


export const useAssignedTerminal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            userId,
            terminalId,
        }: {
            userId: string;
            terminalId: string;
        }) => assignedTerminal(userId, terminalId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cashier"] });
        },
    });
};
export const useUpdateAssignedTerminal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            userId,
            terminalId,
        }: {
            id: string;
            userId: string;
            terminalId: string;
        }) => updateAssignedTerminal(id, userId, terminalId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cashier"] });
        },
    });
};
export const useAssignedCash = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            userId,
            cashId,
        }: {
            id: string;
            userId: string;
            cashId: string;
        }) => assignedCash(id, userId, cashId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cashier"] });
        },
    });
};