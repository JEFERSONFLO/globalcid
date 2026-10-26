import {
    Injectable
} from '@nestjs/common';

import { SaveNotificationDto } from 'src/aplication/dtos/app/notification/save-notification.dto';

import { NotificationRepository } from 'src/domain/repositories/app/notification/notification.repository';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaNotificationRepository implements NotificationRepository {

    constructor(private readonly firebaseService: FirebaseService) { }

    async saveNotification(data: SaveNotificationDto): Promise<any> {
        const create = await prisma.notification.create({
            data: {
                title: data.title,
                body: data.body,
                type: data.type,
                isRead: false,
                senderUserId: data.senderUserId,
                receiverDriverId: data.receiverDriverId,
            },
        });

        /*   console.log("Driver FCM Tokens:", driver?.user.fcmTokens[0]?.token); */
        return create;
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