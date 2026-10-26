import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { getDriverRegistrationError } from "../../../../../utils/driverRegistrationError";

export interface Seat {
    seatSvgId: string;
    name: string;
    key_svg?: string;
}
export interface SeatDtoV2 {
    seatv2: Seat[];
}
export const SeatServiceV2 = async (data: SeatDtoV2) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/register-driver-account-guard/seat/v2/vehicles", data);
        console.log("respuesta de la api para registrar asientos", response)
        return response.data;
    } catch (error: unknown) {
        throw getDriverRegistrationError(error, "No se pudo guardar la configuración de asientos");
    }
}
