import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { SeatResponse, SeatResponseV2 } from "../types/model/Seats.model";

export const SeatsDriver = async (
    idDriver: string
): Promise<SeatResponse[]> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/vehicle/details/${idDriver}/seats`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};


export const SeatsDriverV2 = async (
    idDriver: string
): Promise<SeatResponseV2> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/vehicle/details/v2/${idDriver}/seats`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};
