import { AppNotification } from "@/context/NotificationProvider";
import {
    getInitialNotification,
    getMessaging,
    onMessage,
    onNotificationOpenedApp
} from "@react-native-firebase/messaging";
import { Alert, Linking } from "react-native";
import notifee, {
    AndroidImportance,
    AndroidStyle,
} from "@notifee/react-native";
import { showChatNotification } from "./notifee/notifee";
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
        const driverName = remoteMessage?.data?.driverName as string | undefined;
        const driverAvatar = remoteMessage?.data?.driverAvatar as string | undefined;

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
        await showChatNotification(remoteMessage.data);
        // 🔹 Notificación personalizada
        showNotification({
            type: "simple",
            title: title ?? "Notificación",
            message: body ?? "Tienes un nuevo mensaje",
            // driverAvatar: driverAvatar ?? "N/A",
            // driverName: driverName ?? "N/A",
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

    return unsubscribeOpened;
}
