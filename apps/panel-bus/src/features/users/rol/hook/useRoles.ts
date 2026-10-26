import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { AxiosError } from "axios"
import type { RolCreateDto, RolesResponse } from "../interface/roles.interface"
import { CreateRolService, PermissionsService, RolesAssingService, RolesService, ToggleRolService } from "../services/roles.service"
import type { RoleAssingDto } from "../interface/roles.assing.interface"
import type { PermissionsResponse } from "../interface/permission.interface"

export const useRoles = (page: number, limit: number) => {
    return useQuery<RolesResponse>({
        queryKey: ["roles", page, limit],
        queryFn: () => RolesService(page, limit),
        staleTime: 5 * 60 * 1000,
        retry: (failures, error) => {
            const status = (error as AxiosError).response?.status;
            return status !== 401 && status !== 403 && failures < 2;
        },
    })
}

export const usePermissions = (enabled: boolean) => {
    return useQuery<PermissionsResponse>({
        queryKey: ["permissions", "all"],
        queryFn: PermissionsService,
        enabled,
        staleTime: 5 * 60 * 1000,
        retry: (failures, error) => {
            const status = (error as AxiosError).response?.status;
            return status !== 401 && status !== 403 && failures < 2;
        },
    })
}


export const useAssignRolePermission = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: RoleAssingDto) => RolesAssingService(data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["roles"],
            });
        },
    });
};

export const useCreateRol = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: RolCreateDto) => CreateRolService(data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["roles"],
            });
        },
    });
}

export const useToggleRol = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => ToggleRolService(id),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["roles"],
            })
        }
    })
}