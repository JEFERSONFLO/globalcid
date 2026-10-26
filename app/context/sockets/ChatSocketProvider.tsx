import { API } from "@/constants/api/api";
import { getToken } from "@/services/asyncStorageService";
import React, {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { Socket, io } from "socket.io-client";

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
    sendMessage: (chatId: string, message: string) => void;
    markAsRead: (chatId: string) => void;
    typingUsers: Record<string, string>;
};

const ChatSocketContext = createContext<ChatSocketContextType>({
    chatSocket: null,
    chats: [],
    sendMessage: () => { },
    markAsRead: () => { },
    typingUsers: {},
});

export const useChatSocket = () => useContext(ChatSocketContext);

export const ChatSocketProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const [chatSocket, setChatSocket] = useState<Socket | null>(null);
    const [chats, setChats] = useState<any[]>([]);
    const socketRef = useRef<Socket | null>(null);
    const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
    const sortChats = (data: any[]) =>
        [...data].sort(
            (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
        );

    const normalizeChats = (data: any[]) =>
        sortChats(data).map((chat) => ({
            ...chat,
            online: chat.online === true ? "online" : "offline",
        }));
    const markAsRead = (chatId: string) => {
        socketRef.current?.emit("chat:read", { chatId });
    };
    useEffect(() => {
        const connect = async () => {
            const token = await getToken();
            if (!token) return;

            const socket = io(`${API}/chat`, {
                auth: { token },
                reconnection: true,
            });

            socket.on("connect", () => {
                console.log("💬 conectado");
                socket.emit("chat:get_conversations");
            });

            // Lista inicial de chats
            socket.on("chat:conversations", (data) => {
                setChats(normalizeChats(data));
            });

            // Actualización completa (nuevo mensaje O cambio de estado online)
            socket.on("chat:updated", (data) => {
                setChats(normalizeChats(data));
            });

            // ✅ Reordenar lista al recibir mensaje nuevo
            // Los listeners de contenido están en ConversationScreen
            socket.on("chat:receive_message", (msg: ChatMessage) => {
                setChats((prev) => {
                    const index = prev.findIndex((c) => c.id === msg.chatId);
                    if (index === -1) return prev;

                    const updated = [...prev];
                    const chat = {
                        ...updated[index],
                        lastMessage: msg.content, // ✅ era msg.message
                        time: msg.at,
                    };
                    updated.splice(index, 1);
                    updated.unshift(chat);
                    return updated;
                });
            });

            // ✅ También reordenar cuando yo envío un mensaje
            socket.on("chat:message_sent", (msg: ChatMessage) => {
                setChats((prev) => {
                    const index = prev.findIndex((c) => c.id === msg.chatId);
                    if (index === -1) return prev;

                    const updated = [...prev];
                    const chat = {
                        ...updated[index],
                        lastMessage: msg.content,
                        time: msg.at,
                    };
                    updated.splice(index, 1);
                    updated.unshift(chat);
                    return updated;
                });
            });
            socket.on("chat:message_status", ({ chatId, status }) => {
                if (status !== "read") return;

                setChats((prev) => {
                    const index = prev.findIndex((c) => c.id === chatId);
                    if (index === -1) return prev;

                    const updated = [...prev];
                    updated[index] = {
                        ...updated[index],
                        status: "read",
                    };

                    return updated;
                });
            });
            socket.on("chat:typing", ({ chatId, userId }) => {
                setTypingUsers((prev) => ({
                    ...prev,
                    [chatId]: userId,
                }));
            });
            socket.on("chat:stop_typing", ({ chatId, userId }) => {
                setTypingUsers((prev) => {
                    if (prev[chatId] !== userId) return prev;

                    const updated = { ...prev };
                    delete updated[chatId];
                    return updated;
                });
            });
            socketRef.current = socket;
            setChatSocket(socket);
        };

        connect();

        return () => {
            socketRef.current?.off();
            socketRef.current?.disconnect();
        };
    }, []);

    const sendMessage = (chatId: string, message: string) => {
        socketRef.current?.emit("chat:send_message", { chatId, message });
    };

    return (
        <ChatSocketContext.Provider
            value={{ chatSocket, chats, sendMessage, markAsRead, typingUsers }}
        >
            {children}
        </ChatSocketContext.Provider>
    );
};
