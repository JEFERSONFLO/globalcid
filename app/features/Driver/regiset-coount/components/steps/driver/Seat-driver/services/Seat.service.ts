import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";

interface Seats {
    //seatSvgId: string;
    name: string;
    seatIndex: number;
    position: string;
}
export interface SeatDto {
    driverId?: string;
    vehicleId?: string;
    seats: Seats[];
}


export const SeatService = async (data: SeatDto) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/register-driver-account-guard/seat/v2/vehicles", data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message || "Error en la API");
    }
};