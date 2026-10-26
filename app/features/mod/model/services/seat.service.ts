import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const SeatService = async () => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.get("/driver/seat/me", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("SeatService error:", error);
        handleApiError(error);
    }
};

export type reservationDta = {
    id: string[];
    externalName: string;
};

export const ReservationSeat = async (data: reservationDta) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        console.log('data de reservacion enviada', data)
        const response = await api.post("/driver/reservation/driver", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        console.log("SeatService response:", response.data);
        return response.data;
    } catch (error) {
        console.error("SeatService error:", error);
        handleApiError(error);
    }
};
