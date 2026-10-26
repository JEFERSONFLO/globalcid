import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

interface ReservationActionPayload {
    reservationId: string;
    action: "ACCEPTED" | "REJECTED";
}

export const reservationsAction = async (payload: ReservationActionPayload) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.post("/reservations/action", payload, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error: any) {
        console.log("Error en reservationsAction:", error);
        handleApiError(error);

    }
};
