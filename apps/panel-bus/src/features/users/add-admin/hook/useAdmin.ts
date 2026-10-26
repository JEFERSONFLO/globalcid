import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    createAdmin,
    fetchPermissions,
    fetchRoles,
    type RolesResponse,
} from "../services/admin.service";
import type { AdminDto, PermissionsResponse } from "../types/admins.types";

export const useCreateAdmin = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation<any, Error, AdminDto>({
        mutationFn: (data: AdminDto) => createAdmin(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admins"] });
        },
    });

    return {
        ...mutation,
        isLoading: mutation.isPending,
    };
};

export const usePermissions = () => {
    return useQuery<PermissionsResponse>({
        queryKey: ["permissions"],
        queryFn: fetchPermissions,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
export const useRoles = () => {
    return useQuery<RolesResponse[]>({
        queryKey: ["roles"],
        queryFn: fetchRoles,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
