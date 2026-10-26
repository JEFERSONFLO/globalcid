import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Notification } from "../types/notification.type";
import {
    fetchNotification,
    ReadNotification,
} from "../services/notifications.service";
import { onMessage } from "firebase/messaging";
import { messaging } from "../../../firebase/firebase";

export const useNotification = () => {
    const queryClient = useQueryClient();

    const query = useQuery<Notification[]>({
        queryKey: ["notifications"],
        queryFn: fetchNotification,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });

    useEffect(() => {
        const unsubscribe = onMessage(messaging, (payload) => {
            console.log("FCM mensaje recibido:", payload);
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        });

        return () => unsubscribe();
    }, [queryClient]);

    return query;
};

export const useReadNotification = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => ReadNotification(id),
        onSuccess: (variables) => {
            queryClient.setQueryData(["notifications"], (oldData: any) => {
                if (!oldData) return oldData;

                return oldData.map((notif: any) =>
                    notif.id === variables ? { ...notif, read: true } : notif
                );
            });
        },
        onError: (error) => {
            console.error("❌ Error al marcar notificación como leída:", error);
        },
    });
};
