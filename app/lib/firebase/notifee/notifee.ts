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

    const chatId = typeof data?.chatId === "string" ? data.chatId : "";
    if (!chatId) return;

    const notificationData = {
        type: "chat",
        chatId,
        senderType: typeof data.senderType === "string" ? data.senderType : "",
        senderAccountId:
            typeof data.senderAccountId === "string" ? data.senderAccountId : "",
        senderName: typeof data.senderName === "string" ? data.senderName : "Usuario",
        avatar: typeof data.avatar === "string" ? data.avatar : "",
        message: typeof data.message === "string" ? data.message : "",
    };

    await notifee.displayNotification({
        id: `chat-${chatId}`,
        title: notificationData.senderName,
        body: notificationData.message,
        data: notificationData,

        android: {
            channelId: "chat",
            category: AndroidCategory.MESSAGE,
            pressAction: {
                id: "view",
                launchActivity: "default",
            },

            style: {
                type: AndroidStyle.MESSAGING,

                person: {
                    name: notificationData.senderName,
                },

                messages: [
                    {
                        text: notificationData.message,
                        timestamp: Date.now(),

                        person: {
                            name: notificationData.senderName,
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
                    title: "Ver",
                    pressAction: {
                        id: "view",
                        launchActivity: "default",
                    },
                },
            ],
        },
    });
}
