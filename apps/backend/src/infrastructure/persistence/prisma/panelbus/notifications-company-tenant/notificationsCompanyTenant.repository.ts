import { BadRequestException, Injectable } from '@nestjs/common';

import {
  CreateNotificationAdminDto,
  CreateNotificationCompanyTenantDto,
} from 'src/aplication/dtos/admin/notification-admin/notification-admin.dto';
import { NotificationsCompanyTenantRepository } from 'src/domain/repositories/panelbus/notifications-company-tenant/notificationsCompanyTenant.repository';
import { prisma } from 'src/lib/prisma';
import { AccountCompany, accountValid } from 'src/utils/admin-utils';

@Injectable()
export class PrismaNotificationsCompanyTenantRepository
  implements NotificationsCompanyTenantRepository {


  async findAll(adminId: string) {
    const company = await AccountCompany(adminId);
    if (!company) { throw new BadRequestException('El usuario no existe.') }
    const rows = await prisma.notificationCompanyTenant.findMany({
      where: { companyTenantId: company.company.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        typos: true,
        title: true,
        body: true,
        createdAt: true,
        isRead: true,
        senderPassengerId: true,
        senderPassenger: {
          select: {
            first_name: true,
            last_name: true,
          },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      type: row.typos,
      title: row.title,
      message: row.body
        ? row.body.length > 40
          ? row.body.slice(0, 40) + '...'
          : row.body
        : '',
      date: row.createdAt,
      read: row.isRead,
      actorName: row.senderPassenger
        ? `${row.senderPassenger.first_name} ${row.senderPassenger.last_name}`
        : undefined,
      rating: undefined,
    }));
  }

  async read(adminId: string, id: string) {
    const company = await AccountCompany(adminId);
    if (!company) { throw new BadRequestException('El usuario no existe.') }

    const readMark = await prisma.notificationCompanyTenant.update({
      where: { id, companyTenantId: company.company.id },
      data: {
        isRead: true,
      },
    });

    return { message: true };
  }

  async save(data: CreateNotificationCompanyTenantDto) {
    return prisma.notificationCompanyTenant.create({
      data: {
        title: data.title,
        body: data.body,
        typos: data.type,
        isRead: false,
        companyTenantId: data.companyTenantId,
        senderPassengerId: data.senderUserId,
        systemGenerated: data.systemGenerated ?? false,
      },
    });
  }
}
