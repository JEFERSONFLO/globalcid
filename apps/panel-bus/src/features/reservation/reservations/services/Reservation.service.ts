import { api } from "../../../../services/axiosInstance";
import { handleApiError } from "../../../../utils/error";
import type { ReservationsResponse, ReservationStatus } from "../types/reservation.type";


export const fetchReservation = async (status: ReservationStatus): Promise<ReservationsResponse> => {
    try {
        const response = await api.get(`Subjecttocompany/reservation/all?status=${status}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching all users:", error);
        handleApiError(error);
        return [];
    }
};
