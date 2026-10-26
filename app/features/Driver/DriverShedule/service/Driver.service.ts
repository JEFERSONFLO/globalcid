import { BusesData } from "@/features/BusesAvailable/types/Bus.type";
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";


export const DriverService = async (
    data: BusesData
): Promise<any> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(
            `/CompanyTenant/indepentiende/${data.id}/${data.date}/${data.idRoute}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return response.data;
    } catch (error: any) {
        console.error("Error in DriverService:", error);
        handleApiError(error);
    }
};
