import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { RuntripInterface } from "../interfaces/Runtrip.Interface";
export const RunTripDriver = async (data: RuntripInterface) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const runtrip = await api.post("/Trip/run ", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return runtrip.data;
    } catch (error: any) {
        handleApiError(error);
    }
};