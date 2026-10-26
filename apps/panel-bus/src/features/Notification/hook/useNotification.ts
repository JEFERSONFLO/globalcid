import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Notification } from "../types/notification.type";
import {
    connectNotificationStream,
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
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ["notifications"] });
            const previousNotifications =
                queryClient.getQueryData<Notification[]>(["notifications"]);

            queryClient.setQueryData(
                ["notifications"],
                (oldData: Notification[] | undefined) =>
                    oldData?.map((notification) =>
                        notification.id === id
                            ? { ...notification, read: true }
                            : notification
                    ) ?? []
            );

            return { previousNotifications };
        },
        onError: (error, _id, context) => {
            if (context?.previousNotifications) {
                queryClient.setQueryData(
                    ["notifications"],
                    context.previousNotifications
                );
            }
            console.error("❌ Error al marcar notificación como leída:", error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        },
    });
};



export const useNotificationStream = () => {
    const queryClient = useQueryClient();

    useEffect(() => {
        const eventSource = connectNotificationStream((notification) => {
            console.log("Nueva notificación:", notification);

            queryClient.setQueryData(
                ["notifications"],
                (oldData: Notification[] | undefined) => {
                    if (!oldData) return [notification];
                    if (oldData.some((item) => item.id === notification.id)) {
                        return oldData;
                    }

                    return [notification, ...oldData];
                }
            );
        });

        return () => {
            eventSource.close();
        };
    }, [queryClient]);
};


