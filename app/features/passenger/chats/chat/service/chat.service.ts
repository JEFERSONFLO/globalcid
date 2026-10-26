
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const ChatService = async (search: string) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/Chat/user?search=${search}`, {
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
