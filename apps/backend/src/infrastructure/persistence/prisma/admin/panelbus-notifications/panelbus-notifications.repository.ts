import { BadRequestException, Injectable } from '@nestjs/common';
import { TyposNotificationCompanyTenant } from 'generated/prisma/client';
import { CreatePanelBusNotificationDto } from 'src/aplication/dtos/admin/panelbus-notifications/create-panelbus-notification.dto';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaPanelBusNotificationsRepository {
  async createForCompany(adminId: string, data: CreatePanelBusNotificationDto) {
    const company = await prisma.companyTenant.findUnique({
      where: { id: data.companyTenantId },
      select: {
        id: true,
        name: true,
        users: {
          where: { isActive: true },
          select: {
            id: true,
            sessions: {
              where: {
                isActive: true,
                expiresAt: { gt: new Date() },
                tokenfcm: { not: null },
              },
              select: {
                tokenfcm: true,
              },
            },
          },
        },
      },
    });

    if (!company) {
      throw new BadRequestException('La empresa no existe.');
    }

    const notification = await prisma.notificationCompanyTenant.create({
      data: {
        title: data.title,
        body: data.body,
        typos: data.type ?? TyposNotificationCompanyTenant.Info,
        isRead: false,
        companyTenantId: company.id,
        systemGenerated: false,
      },
      select: {
        id: true,
        title: true,
        body: true,
        typos: true,
        isRead: true,
        createdAt: true,
        companyTenantId: true,
      },
    });

    return {
      notification,
      company: {
        id: company.id,
        name: company.name,
      },
      recipientUserIds: company.users.map((user) => user.id),
      recipientFcmTokens: [
        ...new Set(
          company.users.flatMap((user) =>
            user.sessions
              .map((session) => session.tokenfcm)
              .filter((token): token is string => Boolean(token)),
          ),
        ),
      ],
      senderAdminId: adminId,
    };
  }
}
