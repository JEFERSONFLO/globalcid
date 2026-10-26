import { ChatInterface } from "@/features/passenger/chats/chat/interfaces/Chats.interface";
import { useEffect, useState } from "react";
import { ChatService } from "../service/chat.service";

export const useChats = (search: string = "") => {
    const [chats, setChats] = useState<ChatInterface[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchChats = async () => {
        try {
            setLoading(true);
            setError(null);
            // pasamos siempre string seguro a la API
            const data = await ChatService(search || "");
            setChats(data || []);
        } catch (err: any) {
            setError("No se pudieron cargar los chats");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChats();
    }, [search]);

    return {
        chats,
        loading,
        error,
        refetch: fetchChats,
    };
};
