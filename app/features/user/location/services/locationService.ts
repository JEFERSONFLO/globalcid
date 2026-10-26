import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";
import { LocationDto } from "../types/location.type";

export const LocationMy = async (data: LocationDto) => {
    try {
       
        const response = await api.post("/location/my", data);
        return response.data;
    } catch (error: any) {
        console.log(error);
        handleApiError(error);
    }
};