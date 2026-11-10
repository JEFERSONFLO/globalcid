import { API } from "@/constants/api/api";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { getToken } from "@/services/asyncStorageService";
import {
  ChatCacheRole,
  saveChatConversations,
  saveChatMessages,
} from "@/services/sqlite/sqliteService";
import { useQueryClient } from "@tanstack/react-query";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";

export interface ChatMessage {
  id: string;
  chatId: string;
  from: string;
  content: string;
  at: string;
  senderType?: string;
}

type ChatSocketContextType = {
  chatSocket: Socket | null;
  chats: any[];
  driverChats: any[];
  passengerUnreadCount: number;
  driverUnreadCount: number;
  sendMessage: (chatId: string, message: string) => void;
  getDriverChats: (search?: string) => void;
  typingUsers: Record<string, string>;
};

const ChatSocketContext = createContext<ChatSocketContextType>({
  chatSocket: null,
  chats: [],
  driverChats: [],
  passengerUnreadCount: 0,
  driverUnreadCount: 0,
  sendMessage: () => {},
  getDriverChats: () => {},
  typingUsers: {},
});

export const useChatSocket = () => useContext(ChatSocketContext);

const sortChats = (data: any[]) =>
  [...data].sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
  );

const normalizeChats = (data: any[]) =>
  sortChats(data).map((chat) => ({
    ...chat,
    online:
      chat.online === true || chat.online === "online" ? "online" : "offline",
  }));

const normalizePassengerChats = (data: any[]) =>
  normalizeChats(data.filter((chat) => Boolean(chat.driverId)));

const updateChatPreview = (
  chats: any[],
  message: ChatMessage,
  isMine: boolean,
) => {
  const index = chats.findIndex((chat) => chat.id === message.chatId);
  if (index === -1) return chats;
  const updated = [...chats];
  updated[index] = {
    ...updated[index],
    lastMessage: message.content,
    time: message.at,
    lastMessageIsMine: isMine,
    lastMessageRead: false,
    unread: isMine
      ? updated[index].unread
      : Math.max(0, Number(updated[index].unread) || 0) + 1,
  };
  return sortChats(updated);
};

export const ChatSocketProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { data: user } = useUserMe();
  const accountId = user?.account.id || "";
  const accountIdRef = useRef(accountId);
  const queryClient = useQueryClient();
  const [chatSocket, setChatSocket] = useState<Socket | null>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [driverChats, setDriverChats] = useState<any[]>([]);
  const [passengerUnreadCount, setPassengerUnreadCount] = useState(0);
  const [driverUnreadCount, setDriverUnreadCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const socketRef = useRef<Socket | null>(null);
  const chatsRef = useRef<any[]>([]);
  const driverChatsRef = useRef<any[]>([]);

  useEffect(() => {
    accountIdRef.current = accountId;
  }, [accountId]);

  const storeChats = useCallback((role: ChatCacheRole, data: any[]) => {
    const currentAccountId = accountIdRef.current;
    if (currentAccountId) {
      void saveChatConversations(currentAccountId, role, data).catch(
        (error) => {
          console.error("No se pudo guardar la bandeja de chat local:", error);
        },
      );
    }
  }, []);

  const getDriverChats = useCallback((search?: string) => {
    socketRef.current?.emit("getDriverChats", search ? { search } : {});
  }, []);

  const sendMessage = useCallback((chatId: string, message: string) => {
    socketRef.current?.emit("chat:send_message", { chatId, message });
  }, []);

  useEffect(() => {
    const cacheMessage = (message: ChatMessage, isMine: boolean) => {
      const role: ChatCacheRole = isMine
        ? message.senderType === "DRIVER"
          ? "driver"
          : "passenger"
        : message.senderType === "DRIVER"
          ? "passenger"
          : "driver";
      const currentAccountId = accountIdRef.current;
      const normalized = {
        id: message.id,
        chatId: message.chatId,
        content: message.content,
        senderType: message.senderType,
        createdAt: message.at,
        isMine,
      };

      if (currentAccountId) {
        void saveChatMessages(currentAccountId, role, message.chatId, [
          normalized,
        ]).catch((error) => {
          console.error("No se pudo guardar el mensaje local:", error);
        });
        queryClient.setQueryData<any[]>(
          ["chat-messages", currentAccountId, role, message.chatId, 1, 20],
          (current) => {
            if (!Array.isArray(current)) return [normalized];
            if (current.some((item) => item.id === message.id)) return current;
            return [...current, normalized];
          },
        );
      }
    };

    const connect = async () => {
      const token = await getToken();
      if (!token) return;

      const socket = io(`${API}/chat`, {
        auth: { token },
        reconnection: true,
        reconnectionAttempts: 30,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });

      socket.on("connect", () => {
        socket.emit("chat:get_conversations");
        socket.emit("getDriverChats", {});
        socket.emit("chat:get_driver_unread");
        const currentAccountId = accountIdRef.current;
        if (currentAccountId) {
          void queryClient.invalidateQueries({
            queryKey: ["chat-messages", currentAccountId],
          });
        }
      });

      const setPassengerChats = (data: any[]) => {
        const normalized = normalizePassengerChats(
          Array.isArray(data) ? data : [],
        );
        chatsRef.current = normalized;
        setChats(normalized);
        storeChats("passenger", normalized);
      };
      const setCurrentDriverChats = (data: any[]) => {
        const normalized = normalizeChats(Array.isArray(data) ? data : []);
        driverChatsRef.current = normalized;
        setDriverChats(normalized);
        storeChats("driver", normalized);
      };

      socket.on("chat:conversations", setPassengerChats);
      socket.on("chat:updated", setPassengerChats);
      socket.on("userChats", setCurrentDriverChats);
      socket.on("chat:user_unread", (total: number) => {
        if (Number.isInteger(total) && total >= 0)
          setPassengerUnreadCount(total);
      });
      socket.on("chat:driver_unread", (total: number) => {
        if (Number.isInteger(total) && total >= 0) setDriverUnreadCount(total);
      });

      const handleMessage = (message: ChatMessage, isMine: boolean) => {
        cacheMessage(message, isMine);

        const passengerUpdated = updateChatPreview(
          chatsRef.current,
          message,
          isMine,
        );
        if (passengerUpdated !== chatsRef.current) {
          chatsRef.current = passengerUpdated;
          setChats(passengerUpdated);
          storeChats("passenger", passengerUpdated);
        }

        const driverUpdated = updateChatPreview(
          driverChatsRef.current,
          message,
          isMine,
        );
        if (driverUpdated !== driverChatsRef.current) {
          driverChatsRef.current = driverUpdated;
          setDriverChats(driverUpdated);
          storeChats("driver", driverUpdated);
        }
      };

      socket.on("chat:receive_message", (message: ChatMessage) => {
        handleMessage(message, false);
      });
      socket.on("chat:message_sent", (message: ChatMessage) => {
        handleMessage(message, true);
      });
      socket.on("chat:message_status", ({ chatId, status }) => {
        if (status !== "read") return;
        const updateStatus = (items: any[]) =>
          items.map((chat) =>
            chat.id === chatId && chat.lastMessageIsMine
              ? { ...chat, status: "read", lastMessageRead: true }
              : chat,
          );
        const passengerUpdated = updateStatus(chatsRef.current);
        const driverUpdated = updateStatus(driverChatsRef.current);
        chatsRef.current = passengerUpdated;
        driverChatsRef.current = driverUpdated;
        setChats(passengerUpdated);
        setDriverChats(driverUpdated);
      });
      socket.on("chat:typing", ({ chatId, userId }) => {
        setTypingUsers((current) => ({ ...current, [chatId]: userId }));
      });
      socket.on("chat:stop_typing", ({ chatId, userId }) => {
        setTypingUsers((current) => {
          if (current[chatId] !== userId) return current;
          const updated = { ...current };
          delete updated[chatId];
          return updated;
        });
      });

      socketRef.current = socket;
      setChatSocket(socket);
    };

    void connect();
    return () => {
      socketRef.current?.off();
      socketRef.current?.disconnect();
      socketRef.current = null;
      setChatSocket(null);
    };
  }, [queryClient, storeChats]);

  return (
    <ChatSocketContext.Provider
      value={{
        chatSocket,
        chats,
        driverChats,
        passengerUnreadCount,
        driverUnreadCount,
        sendMessage,
        getDriverChats,
        typingUsers,
      }}
    >
      {children}
    </ChatSocketContext.Provider>
  );
};
