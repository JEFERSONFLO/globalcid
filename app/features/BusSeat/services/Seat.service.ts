// services/Seat.service.ts
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { BusSeatResponse, BusSeatV2Response } from "../interfaces/Seat.interface";

export const BusSeat = async (busId: string): Promise<BusSeatResponse> => {
    try {
        console.log('id del bus', busId)
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/CompanyTenant/seats/Clients/${busId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        console.log('api response de asientos', response.data)
        return response.data as BusSeatResponse;
    } catch (error: any) {
        console.error("Error in BusSeat:", error);
        handleApiError(error);
    }
};


export const BusSeatV2 = async (busId: string): Promise<BusSeatV2Response> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/CompanyTenant/seats/Clients/V2/${busId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        console.log('api response de asientos', response.data)
        return response.data;
    } catch (error: any) {
        console.error("Error in BusSeat:", error);
        handleApiError(error);
    }

}