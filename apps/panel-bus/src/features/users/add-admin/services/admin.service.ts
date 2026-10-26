import type { AdminDto, PermissionsResponse } from "../types/admins.types";
import { api } from "./../../../../services/axiosInstance";

export const createAdmin = async (data: AdminDto) => {
    try {
        const response = await api.post(`company/bus/admin/users`, data);
        return response.data;
    } catch (error) {
        console.error("Error creating admin:", error);
        throw error;
    }
};


export const fetchPermissions = async (): Promise<PermissionsResponse> => {
    try {
        const response = await api.get("/admin/user/permissions");
        console.log('respuesta de permisos', response.data)
        return response.data;
    } catch (error) {
        console.error("Error fetch Permissions", error);
        throw error;
    }
};
export interface RolesResponse {
    id: string,
    name: string,
}
export const fetchRoles = async (): Promise<RolesResponse[]> => {
    try {

        const response = await api.get("/Subjecttocompany/roles/admin")
        console.log('respuesta de los roles de los administradores', response.data)
        return response.data
    } catch (error) {
        console.error("Error fetch Permissions", error);
        throw error;
    }
}/*  sx={{ color: theme.palette.primary.dark }} */