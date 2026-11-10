import { useUserMe } from "@/features/user/hooks/useUserMe";
import {
  ChatCacheRole,
  getCachedChatMessages,
  saveChatMessages,
} from "@/services/sqlite/sqliteService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { fetchChatMessages } from "../services/messages.service";

export const useChatMessages = (
  chatId: string,
  page: number = 1,
  limit: number = 20,
  role: ChatCacheRole = "passenger",
) => {
  const { data: user } = useUserMe();
  const accountId = user?.account.id || "";
  const queryClient = useQueryClient();
  const queryKey = [
    "chat-messages",
    accountId,
    role,
    chatId,
    page,
    limit,
  ] as const;

  useEffect(() => {
    if (!accountId || !chatId) return;
    let active = true;
    void getCachedChatMessages(
      accountId,
      role,
      chatId,
      limit,
      (page - 1) * limit,
    ).then((cached) => {
      if (active && cached.length > 0) {
        queryClient.setQueryData(
          ["chat-messages", accountId, role, chatId, page, limit],
          cached,
        );
      }
    });
    return () => {
      active = false;
    };
  }, [accountId, chatId, limit, page, queryClient, role]);

  return useQuery<any[]>({
    queryKey,
    queryFn: async () => {
      const cached = await getCachedChatMessages(
        accountId,
        role,
        chatId,
        limit,
        (page - 1) * limit,
      );
      try {
        const messages = await fetchChatMessages(chatId, page, limit);
        try {
          await saveChatMessages(accountId, role, chatId, messages);
        } catch (cacheError) {
          console.error("No se pudo guardar el historial local:", cacheError);
        }
        return messages;
      } catch (error) {
        if (cached.length > 0) return cached;
        throw error;
      }
    },
    enabled: !!chatId && !!accountId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchOnMount: "always",
    retry: 1,
  });
};
