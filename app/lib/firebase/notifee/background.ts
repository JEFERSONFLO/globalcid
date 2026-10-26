
import { getMessaging, setBackgroundMessageHandler } from "@react-native-firebase/messaging";

import { initFirebase } from "../init";
import { showChatNotification } from "./notifee";

initFirebase();

const messaging = getMessaging();

setBackgroundMessageHandler(messaging, async remoteMessage => {
    console.log("📩 Background:", remoteMessage);

    await showChatNotification(remoteMessage.data);
});