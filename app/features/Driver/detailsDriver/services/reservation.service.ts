import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { SeatSubmit } from "../types/model/SeatSubmit.model";

export const createReservation = async (data: SeatSubmit) => {
    console.log("Creating reservation:", data);
    const token = await getToken();
    ensureTokenExists(token);
    try {
        const response = await api.post("/reservations", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        console.log("Reservation created successfully:", response.data);
        return response.data;
    } catch (error: any) {
        // devolvemos el error al hook
        console.error("Reservation error:", error?.response?.data || error.message);
        throw error;
    }
};
