import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export interface RegisterRouteDriverAccount {
    driverId?: string;
    routerId: string[];
}

export const registerRoutesDriver = async (
    data: RegisterRouteDriverAccount
) => {
    try {
        console.log('datos en Api directa', data)
        const response = await api.post("/register-driver/Routes", data);
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};
