import { api } from "../../../services/axiosInstance";
import type { Notification, NotificationType } from "../types/notification.type";

type RawNotification = Record<string, any>;

const getNotificationPayload = (payload: any): RawNotification => {
  if (payload?.notification && typeof payload.notification === "object") {
    return payload.notification;
  }

  if (
    payload?.data?.notification &&
    typeof payload.data.notification === "object"
  ) {
    return payload.data.notification;
  }

  if (payload?.data && typeof payload.data === "object") {
    return payload.data;
  }

  return payload ?? {};
};

const getNotificationDate = (notification: RawNotification) => {
  return (
    notification.date ??
    notification.createdAt ??
    notification.created_at ??
    notification.timestamp ??
    notification.sentAt ??
    notification.sent_at ??
    new Date().toISOString()
  );
};

export const normalizeNotification = (payload: any): Notification => {
  const notification = getNotificationPayload(payload);
  const date = getNotificationDate(notification);
  const id =
    notification.id ??
    notification._id ??
    notification.notificationId ??
    notification.notification_id ??
    `${date}-${notification.title ?? notification.message ?? "notification"}`;

  return {
    id: String(id),
    type: (notification.type ?? "Info") as NotificationType,
    title: String(notification.title ?? "Notificación"),
    message: String(
      notification.message ?? notification.body ?? notification.description ?? ""
    ),
    date,
    read: Boolean(notification.read ?? notification.isRead ?? false),
    relatedId: notification.relatedId ?? notification.related_id,
    actorName: notification.actorName ?? notification.actor_name,
    rating:
      notification.rating !== undefined ? Number(notification.rating) : undefined,
  };
};

const normalizeNotificationList = (payload: any): Notification[] => {
  const notifications = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.notifications)
        ? payload.notifications
        : Array.isArray(payload?.data?.notifications)
          ? payload.data.notifications
          : [];

  return Array.isArray(notifications)
    ? notifications.map(normalizeNotification)
    : [];
};

export const fetchNotification = async (): Promise<Notification[]> => {
  try {
    const response = await api.get("notificationsCompanyTenant/all");
    // console.log(" respuesta de las notificaciones", response.data)
    return normalizeNotificationList(response.data);
  } catch (error) {
    // console.error("Error fetching all users:", error);
    throw error;
  }
};

export const ReadNotification = async (id: string) => {

  try {
    const response = await api.post(`/notificationsCompanyTenant/read/${id}`)
    // console.log('respuesta de la lectura de la notifiacion update:::', response.data)
    return response.data
  } catch (error) {
    // console.error("Error ReadNotification:::", error)
    throw error
  }

}
export const connectNotificationStream = (
  onMessage: (notification: any) => void
) => {
  const eventSource = new EventSource(
    `${import.meta.env.VITE_API_URL_DEVELOP}notifications/stream`,
    {
      withCredentials: true,
    }
  );

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(normalizeNotification(data));
    } catch (error) {
      console.error("Error parseando notificación SSE:", error);
    }
  };

  eventSource.onerror = (error) => {
    console.error("SSE Error:", error);
  };

  return eventSource;
};
