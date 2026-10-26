import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { LayoutResponse } from "../types/layout";

export const LayoutService = async (type?: string): Promise<LayoutResponse[]> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const query = type ? `?type=${encodeURIComponent(type)}` : "";
        console.log(query)
        const response = await api.get(`/layout?${query}`);

        console.log("Respuesta de LayoutService:", response.data);

        return response.data;
    } catch (error: any) {
        const apiError = error?.response?.data;
        throw new Error(apiError?.message || "Error en la API de Layout");
    }
};