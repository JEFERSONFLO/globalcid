import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { PickedUpInterface } from "../interfaces/PickedUp.interface";

export const PickedPassengerService = async (data: PickedUpInterface) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/reservations/picked/up", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};
