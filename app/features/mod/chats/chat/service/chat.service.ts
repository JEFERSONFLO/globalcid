import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const ChatService = async (search: string, page = 1, limit = 10) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        // siempre enviamos string aunque sea vacío
        const response = await api.get(`/Chat/driver`, {
            headers: { Authorization: `Bearer ${token}` },
            params: { search: search || "", page, limit },
        });

        return response.data;
    } catch (error: any) {
        console.error("Error al traer los chats", error);
        handleApiError(error);
    }
};
