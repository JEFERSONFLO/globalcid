import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export interface DriverLocationData {
    driverId: string; // ✅ corregido
}
export type data = {
    destinationAddress: string;
    destinationStreetName: string;
    originAddress: string;
    originStreetName: string;
};

export type LocationDriverResponse = {
    isInRange: boolean;
    distance: string;
    message: string;
    data: data;
};

export const DriverLocationService = async (data: DriverLocationData):Promise<LocationDriverResponse> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/location/validation/location", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        console.error("Error in DriverLocationService:", error);
        handleApiError(error);
    }
};
