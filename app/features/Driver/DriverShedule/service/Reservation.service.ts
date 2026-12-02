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
    idempotencyKey?: string;
}

export interface IndependentCheckoutResponse {
    checkoutUrl: string;
    reservationId: string;
    expiresAt: string;
}

export const DriverReservation = async (
    data: ConfirmReservationDto
): Promise<IndependentCheckoutResponse> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const { idempotencyKey, ...reservationData } = data;
        const headers = {
            Authorization: `Bearer ${token}`,
            ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
        };
        const reservationResponse = await api.post(
            "/independent/reservation/company",
            reservationData,
            {
                headers,
            }
        );
        const response = await api.post(
            "/Payments/Independent/create-preference",
            { reservationId: reservationResponse.data.id },
            { headers }
        );
        return response.data;
    } catch (error: any) {
        console.error("Error in BusReservation:", error);
        handleApiError(error);
    }
};
