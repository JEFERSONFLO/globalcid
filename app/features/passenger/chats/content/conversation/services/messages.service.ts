import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { ChatmessagesInterface } from "../interfaces/Chatmessages.interface";

export const fetchChatMessages = async (
    chatId: string,
    page: number = 1,
    limit: number = 30
) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.get(`/Chat/${chatId}/messages`, {
            params: {
                page,
                limit,
            },
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error al traer los mensajes", error);
        handleApiError(error);
        throw error;
    }
};