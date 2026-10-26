import { SaveNotificationDto } from "src/aplication/dtos/app/notification/save-notification.dto";

export const NOTIFICATION_REPOSITORY = 'NOTIFICATION_REPOSITORY';
export interface NotificationRepository {
    saveNotification(data: SaveNotificationDto): Promise<any>;
    findAllNotifications(): Promise<any>;
    findNotificationById(): Promise<any>;
    updateNotification(): Promise<any>;
    deleteNotification(): Promise<any>;
    findNotificationsByUserId(): Promise<any>;
    findNotificationsByType(): Promise<any>;
    findNotificationsByStatus(): Promise<any>;
    markNotificationAsRead(): Promise<any>;
    markNotificationAsUnread(): Promise<any>;
    deleteAllNotifications(): Promise<any>;
    deleteNotificationsByUserId(): Promise<any>;

}