import notifee, {
    AndroidImportance,
    AndroidStyle,
    AndroidCategory,
} from "@notifee/react-native";

let initialized = false;

export async function initNotifee() {
    if (initialized) return;

    await notifee.createChannel({
        id: "chat",
        name: "Chats",
        importance: AndroidImportance.HIGH,
    });

    initialized = true;
}

export async function showChatNotification(data: any) {
    await initNotifee();

    await notifee.displayNotification({
        title: data.senderName ?? "Mensaje",
        body: data.message ?? "",

        android: {
            channelId: "chat",
            category: AndroidCategory.MESSAGE,

            style: {
                type: AndroidStyle.MESSAGING,

                person: {
                    name: data.senderName ?? "Usuario",
                },

                messages: [
                    {
                        text: data.message ?? "",
                        timestamp: Date.now(),

                        person: {
                            name: data.senderName ?? "Usuario",
                        },
                    },
                ],
            },

            actions: [
                {
                    title: "Responder",
                    pressAction: {
                        id: "reply",
                    },
                    input: {
                        allowFreeFormInput: true,
                        placeholder: "Responder...",
                    },
                },

                {
                    title: "Marcar leído",
                    pressAction: {
                        id: "read",
                    },
                },
            ],
        },
    });
}