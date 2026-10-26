import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const validationDriver = async (driverId: string) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/location/validation/location",  driverId , {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data
    } catch (error: any) {
        console.log(' Error en Localización', error)
        handleApiError(error)
    }
}