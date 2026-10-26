/*  */

import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { DriverResponse } from "../types/types.vehicle";

export const DriverMe = async (): Promise<DriverResponse> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get("/driver/profile/me", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        console.log("response", response.data)
        return response.data;
    } catch (error: any) {
        console.error(error)
        handleApiError(error);
    }
};

