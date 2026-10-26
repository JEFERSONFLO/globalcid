import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";

export const validCredit = async () => {
    try {
        const response = await api.get("/credits/valid");
        console.log(response.data)
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};
