import { api } from "../../../services/axiosInstance";
import type { Notification } from "../types/notification.type";

export const fetchNotification = async (): Promise<Notification[]> => {
  try {
    const response = await api.get("notificationAdmin/all");
    console.log(" respuesta de las notificaciones", response.data)
    return response.data;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw error;
  }
};

export const ReadNotification = async (id: string) => {

  try {
    const response = await api.post(`/notificationAdmin/read/${id}`)
    console.log('respuesta de la lectura de la notifiacion update:::', response.data)
    return response.data
  } catch (error) {
    console.error("Error ReadNotification:::", error)
    throw error
  }

}