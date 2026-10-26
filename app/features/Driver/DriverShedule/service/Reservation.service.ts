import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export interface ConfirmReservationDto {
    busId: string;
    idRoute: string;
    seatIds?: string;
    busAvailabilityId: string;
    dni?: string;
    descripcion?: string;
    foto?: string;
    palabraSecreta?: string;
}

export const DriverReservation = async (
    data: ConfirmReservationDto
): Promise<any> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.post(
            "/Payments/Independent/create-preference",
            data,
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        console.log("response data::", response.data);
        return response.data;
    } catch (error: any) {
        console.error("Error in BusReservation:", error);
        handleApiError(error);
    }
};
