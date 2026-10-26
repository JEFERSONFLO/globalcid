/* /Chat */
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { ChatInterface } from "../interfaces/chat.interface";

export const ChatService = async (data: ChatInterface) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post(`/Chat`, data, {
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
