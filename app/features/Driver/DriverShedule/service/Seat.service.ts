// services/Seat.service.ts
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { BusSeatResponse } from "../interfaces/Seat.driver.interface";



export const DriverSeat = async (carId: string): Promise<BusSeatResponse> => {
    try {
        console.log('id del car', carId)
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/CompanyTenant/seats/Clients/${carId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        console.log('api response de asientos', response.data)
        return response.data as BusSeatResponse;
    } catch (error: any) {
        console.error("Error in DriverSeat:", error);
        handleApiError(error);
    }
};
