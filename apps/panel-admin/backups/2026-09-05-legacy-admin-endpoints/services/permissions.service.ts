import { api } from "./axiosInstance";

export interface PermissionResponse {
    success: boolean;
}

export const checkAdminPermission = async (permission: string): Promise<PermissionResponse> => {
    try {
        const response = await api.get(`admin/user/permissions/${permission}`);
        console.log('RESPUESTA DE LA VALIDACION DE PERMISO')
        return response.data;
    } catch (error) {
        console.error(`Error checking permission "${permission}":`, error);
        throw error;
    }
};
