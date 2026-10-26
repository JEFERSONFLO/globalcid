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

export const BusReservation = async (
    data: ConfirmReservationDto
): Promise<any> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        console.log("datos de los que se envian para la reservacion", data);
        const response = await api.post(
            "/Payments/company/create-preference",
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
