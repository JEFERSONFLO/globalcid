/* /Chat/messages/read/client */

import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { ChatmessagesInterface } from "../interfaces/Chatmessages.interface";
import { handleApiError } from "@/utils/error";

export const MarkMessageService = async (chatId: ChatmessagesInterface) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post(`/Chat/messages/read/client`, chatId, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error al traer los mesanjes", error);
    handleApiError(error);
  }
};
