// hook useChats.tsx
import { useUserMe } from "@/features/user/hooks/useUserMe";
import {
  getCachedChatConversations,
  saveChatConversations,
} from "@/services/sqlite/sqliteService";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatInterface } from "../interfaces/Chats.interface";
import { ChatService } from "../service/chat.service";

export const useChats = (search: string = "") => {
  const { data: user } = useUserMe();
  const accountId = user?.account.id || "";
  const [chats, setChats] = useState<ChatInterface[]>([]);
  const chatsRef = useRef<ChatInterface[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const updateChats = useCallback((data: ChatInterface[]) => {
    chatsRef.current = data;
    setChats(data);
  }, []);

  const fetchChats = useCallback(
    async (nextPage = 1) => {
      if (!accountId) return;
      try {
        if (nextPage === 1 && chatsRef.current.length === 0) setLoading(true);
        setError(null);
        const response = ((await ChatService(search, nextPage, 10)) ||
          []) as ChatInterface[];
        const data = response.filter((chat) => Boolean(chat.driverId));
        const current = chatsRef.current;
        const merged = nextPage === 1 ? data : [...current, ...data];
        const normalized = Array.from(
          new Map(merged.map((chat) => [chat.id, chat])).values(),
        ).sort(
          (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
        );
        updateChats(normalized);
        if (!search) {
          void saveChatConversations(accountId, "passenger", data).catch(
            (cacheError) => {
              console.error("No se pudo guardar la bandeja local:", cacheError);
            },
          );
        }
        setPage(nextPage);
        setHasMore(response.length === 10);
      } catch {
        if (!search && nextPage > 1) {
          const cached = await getCachedChatConversations(
            accountId,
            "passenger",
            10,
            (nextPage - 1) * 10,
          );
          setHasMore(cached.length === 10);
          if (cached.length > 0) {
            const merged = [...chatsRef.current, ...cached];
            updateChats(
              Array.from(
                new Map(merged.map((chat) => [chat.id, chat])).values(),
              ).sort(
                (a, b) =>
                  new Date(b.time).getTime() - new Date(a.time).getTime(),
              ),
            );
            setPage(nextPage);
          }
        }
        if (chatsRef.current.length === 0) {
          setError("No se pudieron cargar los chats");
        }
      } finally {
        setLoading(false);
      }
    },
    [accountId, search, updateChats],
  );

  useEffect(() => {
    let active = true;
    const load = async () => {
      updateChats([]);
      setPage(1);
      setHasMore(true);
      if (!accountId) return;
      if (!search) {
        const cached = await getCachedChatConversations(
          accountId,
          "passenger",
          10,
        );
        if (!active) return;
        updateChats(cached);
        if (cached.length > 0) setLoading(false);
      }
      if (active) await fetchChats(1);
    };
    void load();
    return () => {
      active = false;
    };
  }, [accountId, fetchChats, search, updateChats]);

  const loadMore = () => {
    if (!loading && hasMore) void fetchChats(page + 1);
  };

  return {
    chats,
    loading,
    error,
    hasMore,
    loadMore,
    refetch: () => fetchChats(1),
  };
};
