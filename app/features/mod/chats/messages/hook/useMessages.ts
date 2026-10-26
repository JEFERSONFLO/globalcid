import { useEffect, useState } from "react";
import { MessagesResponse } from "../interfaces/messages.response.interface";
import { MessageService } from "../services/messages.service";


export const useMessages = (conversationId: string) => {
    const [messages, setMessages] = useState<MessagesResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchMessages = async () => {
        if (!conversationId) return; // evita llamadas si no hay id

        try {
            setLoading(true);
            setError(null);
            console.log("id del chat", conversationId); // log solo cuando cambia
            const data = await MessageService({ conversationId });
            setMessages(data || []);
        } catch (err: any) {
            setError("No se pudieron cargar los messages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [conversationId]);

    return {
        messages,
        loading,
        error,
        refetch: fetchMessages,
    };
};
