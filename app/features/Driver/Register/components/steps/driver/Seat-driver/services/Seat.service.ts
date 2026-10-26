import { api } from "@/services/axiosInstance";

interface Seats {
    name: string;
    seatIndex: Number;
    position: string;
}
export interface SeatDto {
    driverId: string;
    vehicleId: string;
    seats: Seats[];
}
export const SeatService = async (data: SeatDto) => {
    try {
        const response = await api.post("/register-driver/seat/vehicles", data);
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message || "Error en la API");
    }
};
