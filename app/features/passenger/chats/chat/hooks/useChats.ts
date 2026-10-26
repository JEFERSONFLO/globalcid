// hook useChats.tsx
import { useEffect, useState } from "react";
import { ChatInterface } from "../interfaces/Chats.interface";
import { ChatService } from "../service/chat.service";

export const useChats = (search: string = "") => {
    const [chats, setChats] = useState<ChatInterface[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchChats = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await ChatService(search);
            setChats(data || []);
        } catch (err: any) {
            setError("No se pudieron cargar los chats");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChats();
        // cada vez que cambie search, se vuelve a hacer la petición
    }, [search]);

    return {
        chats,
        loading,
        error,
        refetch: fetchChats,
    };
};
