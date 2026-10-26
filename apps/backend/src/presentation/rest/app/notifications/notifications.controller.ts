// src/modules/notifications/notifications.controller.ts
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { SendNotificationDto } from 'src/aplication/dtos/app/notification/send-notification.dto';
import { NotificationUseCase } from 'src/aplication/use-cases/app/notification/notification.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';


@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
    constructor(
        private readonly firebaseService: FirebaseService,
        private readonly notificationUseCase: NotificationUseCase,
    ) { }
    @Post()
    @ApiOperation({ summary: 'Simular mensaje tipo WhatsApp' })
    async sendNotification(): Promise<string | null> {
        return this.firebaseService.sendNotificationToDevice(
            'dqDDJ0lES2aKI0bVJ9-Cum:APA91bGFq-QVvOOFzzNEcAZhF49CFTC-IfjdmwpbxOR6ssFntTXgGdQblfOI0mIsugHo2gXnM5CdYnEUzPh0xuWWRlGJFhL6jMIv5AfhpT4XyzdEf2M076o',
            {
                android: {
                    priority: 'high',
                },
                apns: {
                    payload: {
                        aps: {
                            contentAvailable: true,
                        },
                    },
                },
                data: {
                    type: 'chat',
                    conversationId: 'conv_001',
                    senderId: '123',
                    senderName: 'María',
                    avatar: 'https://i.pravatar.cc/300?img=44',
                    message: 'Hola, ¿cómo estás?',
                    timestamp: Date.now().toString(),
                },
            },
        );
    }

}
