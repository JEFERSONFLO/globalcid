import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { Reservation } from "../types/reservation.type";


export const sendReservationToServer = async (data: Reservation) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/reservations", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        console.log("✅ Reserva enviada al servidor:", response);
        return response.data;
    } catch (error: any) {
        console.error("❌ Error al enviar reserva:", error);
        handleApiError(error);
    }
}