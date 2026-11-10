
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const ChatService = async (search: string, page = 1, limit = 10) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/Chat/user`, {
            params: { search, page, limit },
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        console.error("Error al traer los chats", error);
        handleApiError(error);
    }
};
