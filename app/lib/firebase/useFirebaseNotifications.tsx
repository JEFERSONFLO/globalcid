import { useNotificationMeesage } from "@/context/NotificationProvider";

import {
  setupForegroundListener,
  setupNotificationClickListener,
} from "./listeners";
import { requestNotificationPermission } from "./permissions";
import { getDeviceToken, sendDeviceTokenToServerIfNeeded } from "./token";
import { subscribeToUpdateAppTopic } from "./topics";

import { useEffect, useRef } from "react";

export function useFirebaseNotifications() {
  const { showNotification } = useNotificationMeesage();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    async function initNotifications() {
      const granted = await requestNotificationPermission();
      if (!granted) return;

      const token = await getDeviceToken();

      if (token) {
        await sendDeviceTokenToServerIfNeeded(token);
      }

      await subscribeToUpdateAppTopic();
    }

    initNotifications();

    const unsubscribeForeground =
      setupForegroundListener(showNotification);

    const unsubscribeClicks =
      setupNotificationClickListener();

    return () => {
      unsubscribeForeground();
      unsubscribeClicks();
      initialized.current = false;
    };

  }, [showNotification]);
}