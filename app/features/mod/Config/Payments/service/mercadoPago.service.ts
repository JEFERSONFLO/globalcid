// src/services/mercadoPagoService.ts
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const connectToMercadoPagoAccount = async () => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.get("/mercadopago/connect", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};
