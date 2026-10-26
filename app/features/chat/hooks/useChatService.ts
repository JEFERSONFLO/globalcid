import { useCallback, useState } from "react";

import { ChatInterface } from "../interfaces/chat.interface";
import { ChatService } from "../services/chat.service";

export const useChatService = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const sendChat = useCallback(async (chatData: ChatInterface) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ChatService(chatData);
      setData(response);
      return response;
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    data,
    loading,
    error,
    sendChat,
  };
};
