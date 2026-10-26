import { useQuery } from "@tanstack/react-query";
import { fetchChatMessages } from "../services/messages.service";

export const useChatMessages = (
  chatId: string,
  page: number = 1,
  limit: number = 30
) => {
  return useQuery({
    queryKey: ["chat-messages", chatId, page, limit],
    queryFn: () => fetchChatMessages(chatId, page, limit),
    enabled: !!chatId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1,
  });
};