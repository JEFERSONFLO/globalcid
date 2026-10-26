
import { api } from "../../../services/axiosInstance";
import type { PermissionResponse } from "../interface/permission.comapnies.interface";
import type { RoleResponse } from "../interface/role.comapnies.interface";

export const fetchRolesComapnies = async (): Promise<RoleResponse[]> => {
    try {
        const response = await api.get("/access/admin/roles");
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const fetchRolesComapniesById = async (id: string): Promise<RoleResponse> => {
    try {
        const response = await api.get(`/access/admin/roles/${id}`)
        return response.data
    } catch (error) {
        console.error("error al traer el rol por id", error)
        throw error
    }
}
export const fetchPermissionComapnies = async (): Promise<PermissionResponse[]> => {
    try {
        const response = await api.get("/access/admin/permissions/all");
        return response.data;
    } catch (error) {
        throw error;
    }
}