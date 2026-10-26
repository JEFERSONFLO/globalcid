
import type { RolePermissionsResponse } from "../interfaces/access.interface";
import { api } from "./axiosInstance";



export const AccessService = async (): Promise<RolePermissionsResponse> => {
    const response = await api.get<RolePermissionsResponse>("/admin/my/access");
    return response.data;
};
