import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { StarTripInterface } from "../interfaces/StartTrip.interface";

export const StartServiceTrip = async (data: StarTripInterface) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.post("/Trip/run", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        console.log("error al iniciar el viaje", error);
        handleApiError(error);
    }
};
