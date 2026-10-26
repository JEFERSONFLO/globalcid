import { api } from "@/services/axiosInstance";
import { VehicleDto } from "../types/Vehicle.Dto";

export const AccountDriver = async (vehicle: VehicleDto) => {
    try {
        const response = await api.post(
            "/register-driver/create/vehicle",
            vehicle, // enviamos directamente el objeto JSON
        );

        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message || "Error en la API");
    }
};
