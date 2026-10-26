import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RoleResponse } from "../interface/role.comapnies.interface";
import {
    fetchPermissionComapnies,
    fetchRolesComapnies,
    fetchRolesComapniesById,
} from "../services/role.comapanies.service";
import type { PermissionResponse } from "../interface/permission.comapnies.interface";
import type { AssignmentPermissionsDTO } from "../interface/assignament.permission.interface";
import { AssignmentPermissions, RemovePermissions } from "../services/assignament.permission.service";

export const useRoleCompanies = () => {
    return useQuery<RoleResponse[]>({
        queryKey: ["rolescompanies"],
        queryFn: fetchRolesComapnies,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
export const useRoleCompaniesById = (id: string) => {
    return useQuery<RoleResponse>({
        queryKey: ['rolecompanie', id],
        queryFn: () => fetchRolesComapniesById(id),
        enabled: !!id,
    });
};

export const usePermissionCompanies = () => {
    return useQuery<PermissionResponse[]>({
        queryKey: ["permissioncompanies"],
        queryFn: fetchPermissionComapnies,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useAssignmentPermissions = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: AssignmentPermissionsDTO) => AssignmentPermissions(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["rolescompanies"] });
        },
        onError: (error) => {
            console.error("Error updating company:", error);
        },
    });
};
export const useRemovePermissions = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: AssignmentPermissionsDTO) => RemovePermissions(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["rolecompanie", "rolescompanies"] });
        },
        onError: (error) => {
            console.error("Error updating company:", error);
        },

    })
}