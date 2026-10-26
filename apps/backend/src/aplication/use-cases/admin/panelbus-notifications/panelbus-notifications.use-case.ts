import { Injectable } from '@nestjs/common';
import { CreatePanelBusNotificationDto } from 'src/aplication/dtos/admin/panelbus-notifications/create-panelbus-notification.dto';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { PrismaPanelBusNotificationsRepository } from 'src/infrastructure/persistence/prisma/admin/panelbus-notifications/panelbus-notifications.repository';
import { SseService } from 'src/infrastructure/services/sse/sse-notification.service';

@Injectable()
export class PanelBusNotificationsUseCase {
  constructor(
    private readonly panelBusNotificationsRepository: PrismaPanelBusNotificationsRepository,
    private readonly sseService: SseService,
    private readonly firebaseService: FirebaseService,
  ) { }

  async sendToCompany(adminId: string, data: CreatePanelBusNotificationDto) {
    const result = await this.panelBusNotificationsRepository.createForCompany(
      adminId,
      data,
    );

    const payload = {
      event: 'admin-panelbus-notification',
      notification: {
        id: result.notification.id,
        type: result.notification.typos,
        title: result.notification.title,
        message: result.notification.body ?? '',
        body: result.notification.body,
        date: result.notification.createdAt,
        read: result.notification.isRead,
        companyTenantId: result.notification.companyTenantId,
      },
      sender: {
        type: 'admin',
        id: result.senderAdminId,
      },
    };

    const realtimeSent = this.sseService.sendMany(
      result.recipientUserIds,
      payload,
    );

    const pushResult = await this.sendPushNotifications(
      result.recipientFcmTokens,
      payload.notification,
    );

    return {
      message: true,
      notification: payload.notification,
      company: result.company,
      realtime: {
        recipients: result.recipientUserIds.length,
        sent: realtimeSent,
      },
      push: pushResult,
    };
  }

  private async sendPushNotifications(
    tokens: string[],
    notification: {
      id: string;
      type: string;
      title: string;
      message: string;
      body: string | null;
      date: Date;
      read: boolean;
      companyTenantId: string | null;
    },
  ) {
    if (tokens.length === 0) {
      return {
        tokens: 0,
        success: 0,
        failure: 0,
      };
    }

    const chunks = this.chunk(tokens, 500);
    let success = 0;
    let failure = 0;

    try {
      for (const chunk of chunks) {
        const response = await this.firebaseService.sendNotificationToMany(
          chunk,
          {
            notification: {
              title: notification.title,
              body: notification.body ?? notification.message,
            },
            data: {
              type: 'admin-panelbus-notification',
              notificationId: notification.id,
              notificationType: notification.type,
              companyTenantId: notification.companyTenantId ?? '',
              createdAt: notification.date.toISOString(),
            },
          },
        );

        success += response?.successCount ?? 0;
        failure += response?.failureCount ?? 0;
      }

      return {
        tokens: tokens.length,
        success,
        failure,
      };
    } catch (error: any) {
      console.error(
        'Error al enviar notificacion FCM a panel bus:',
        error?.message || error,
      );

      return {
        tokens: tokens.length,
        success,
        failure: tokens.length - success,
      };
    }
  }

  private chunk<T>(items: T[], size: number): T[][] {
    const chunks: T[][] = [];

    for (let index = 0; index < items.length; index += size) {
      chunks.push(items.slice(index, index + size));
    }

    return chunks;
  }
}
