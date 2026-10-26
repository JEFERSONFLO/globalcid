import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
    deleteUser,
    fetchAllUsers,
    suspendUser,
    type UserId,
} from "../services/user.service";
import type { User } from "../types/uset.type";

export const useAllUsers = () => {
    return useQuery<User[]>({
        queryKey: ["users"],
        queryFn: fetchAllUsers,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
export const useSuspendUser = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, UserId>({
        mutationFn: suspendUser,
        onSuccess: () => {
            // Invalida y refetch inmediatamente
            queryClient.invalidateQueries({ queryKey: ["users"] });
        },
        onError: (error) => {
            console.error("Error al suspender usuario:", error);
        }
    });
};

export const useDeleteUser = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, UserId>({
        mutationFn: deleteUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
        },
        onError: (error) => {
            console.error("Error al eliminar usuario:", error);
        }
    });
};