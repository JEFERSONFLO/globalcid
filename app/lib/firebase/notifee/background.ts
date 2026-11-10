import { api } from "@/services/axiosInstance";
import notifee, { EventType } from "@notifee/react-native";
import {
  getMessaging,
  setBackgroundMessageHandler,
} from "@react-native-firebase/messaging";

import { initFirebase } from "../init";
import { showChatNotification } from "./notifee";

initFirebase();

const messaging = getMessaging();

setBackgroundMessageHandler(messaging, async (remoteMessage) => {
  const data = remoteMessage.data;
  if (data?.type !== "chat" && typeof data?.chatId !== "string") return;

  await showChatNotification(data);
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type !== EventType.ACTION_PRESS || detail.pressAction?.id !== "reply") {
    return;
  }

  const chatId = detail.notification?.data?.chatId;
  const message = detail.input?.trim();

  if (
    typeof chatId !== "string" ||
    !chatId ||
    !message ||
    message.length > 1000
  ) {
    return;
  }

  try {
    await api.post("/Chat/messages", {
      chatId,
      content: message,
    });
  } catch (error) {
    console.error("No se pudo responder la notificación de chat:", error);
  }
});
