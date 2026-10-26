import { PrismaNotificationRepository } from "src/infrastructure/persistence/prisma/app/notification/notification.repository";

export class NotificationUseCase {
    constructor(private readonly NotificationRepository: PrismaNotificationRepository) { }

    async execute(): Promise<any> {

    }
    async saveNotification(): Promise<any> {

    }
    async findAllNotifications(): Promise<any> {

    }
    async findNotificationById(): Promise<any> {

    }
    async updateNotification(): Promise<any> {
    }
    async deleteNotification(): Promise<any> {

    }
    async findNotificationsByUserId(): Promise<any> {

    }
    async findNotificationsByType(): Promise<any> {

    }
    async findNotificationsByStatus(): Promise<any> {

    }
    async markNotificationAsRead(): Promise<any> {

    }
    async markNotificationAsUnread(): Promise<any> {

    }
    async deleteAllNotifications(): Promise<any> {

    }
    async deleteNotificationsByUserId(): Promise<any> {

    }
}