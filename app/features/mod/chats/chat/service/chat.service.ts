import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const ChatService = async (search: string) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        // siempre enviamos string aunque sea vacío
        const response = await api.get(`/Chat/driver`, {
            headers: { Authorization: `Bearer ${token}` },
            params: { search: search || "" }, // evita ?search=undefined
        });

        return response.data;
    } catch (error: any) {
        console.error("Error al traer los chats", error);
        handleApiError(error);
    }
};
