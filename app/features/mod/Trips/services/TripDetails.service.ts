import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { StarTripInterface } from "../../dashboard/interfaces/StartTrip.interface";
import { TripResponse } from "../interfaces/TripDetails.interface";

export const TripDetailsService = async (
    data: StarTripInterface
): Promise<TripResponse | undefined> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/Trip/driver/details", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};
