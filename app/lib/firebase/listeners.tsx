import { AppNotification } from "@/context/NotificationProvider";
import {
    getInitialNotification,
    getMessaging,
    onMessage,
    onNotificationOpenedApp
} from "@react-native-firebase/messaging";
import notifee, { EventType } from "@notifee/react-native";
import { router } from "expo-router";
import { Alert, Linking } from "react-native";

function openChatNotification(data?: Record<string, unknown>) {
    const chatId = typeof data?.chatId === "string" ? data.chatId : "";
    if (!chatId) return;

    const params = {
        id: chatId,
        to: typeof data?.senderAccountId === "string" ? data.senderAccountId : "",
        avatar: typeof data?.avatar === "string" ? data.avatar : "",
        fullname: typeof data?.senderName === "string" ? data.senderName : "Chat",
        phone: "",
        online: "offline",
    };

    if (data?.senderType === "DRIVER") {
        router.push({
            pathname: "/passenger/conversation/Conversation",
            params,
        });
        return;
    }

    router.push({
        pathname: "/mod/chat/messages/Messages",
        params,
    });
}
/**
 * Escucha notificaciones en primer plano (foreground)
 */
export function setupForegroundListener(showNotification: (n: AppNotification) => void) {
    const messaging = getMessaging();

    const unsubscribe = onMessage(messaging, async (remoteMessage) => {
        console.log("📩 Mensaje en foreground:", JSON.stringify(remoteMessage, null, 2));

        const { title, body } = remoteMessage.notification || {};
        const link = remoteMessage?.data?.link as string | undefined;
        const type = remoteMessage?.data?.type;

        // 🔹 Caso especial: forzar actualización
        if (type === "updateApk") {
            Alert.alert(
                title ?? "Nueva actualización 🚀",
                body ?? "Debes actualizar la app para continuar.",
                [
                    {
                        text: "Actualizar",
                        onPress: () => {
                            if (link) Linking.openURL(link);
                        },
                    },
                ],
                { cancelable: false }
            );
            return;
        }
        // Los mensajes del chat ya se reflejan por Socket.IO cuando la app está abierta.
        // El backend los identifica mediante chatId (sin requerir data.type).
        // No mostrar Notifee ni el aviso flotante en primer plano.
        if (type === "chat" || typeof remoteMessage.data?.chatId === "string") {
            return;
        }

        // Mantener los avisos en la app para eventos ajenos al chat.
        // No crear notificaciones de Android tipo chat para esos eventos.
        showNotification({
            type: "simple",
            title: title ?? "Notificación",
            message: body ?? "Tienes un nuevo mensaje",
        });
    });

    return unsubscribe;
}

/**
 * Escucha clics en notificaciones (cuando la app está en background o cerrada)
 */
export function setupNotificationClickListener() {
    const messaging = getMessaging();

    // 🔹 Cuando la app está en background y el usuario toca la notificación
    const unsubscribeOpened = onNotificationOpenedApp(messaging, (remoteMessage) => {
        const link = remoteMessage?.data?.link as string | undefined;
        if (link) Linking.openURL(link);
    });

    // 🔹 Cuando la app se abre desde una notificación (estado "quit")
    getInitialNotification(messaging).then((remoteMessage) => {
        const link = remoteMessage?.data?.link as string | undefined;
        if (link) Linking.openURL(link);
    });

    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
        if (
            (type === EventType.PRESS || type === EventType.ACTION_PRESS) &&
            detail.pressAction?.id === "view"
        ) {
            openChatNotification(detail.notification?.data);
        }
    });

    void notifee.getInitialNotification().then((initialNotification) => {
        if (initialNotification?.pressAction.id === "view") {
            openChatNotification(initialNotification.notification.data);
        }
    });

    return () => {
        unsubscribeOpened();
        unsubscribeNotifee();
    };
}
