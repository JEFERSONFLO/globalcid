import { Injectable } from '@nestjs/common';

import { CreateNotificationAdminDto } from 'src/aplication/dtos/admin/notification-admin/notification-admin.dto';
import { NotificationAdminRepository } from 'src/domain/repositories/admin/notification-admin/notificationAdmin.repository';
import { prisma } from 'src/lib/prisma';
import { accountValid } from 'src/utils/admin-utils';

@Injectable()
export class PrismaNotificationAdminRepository
  implements NotificationAdminRepository {


  async findAll() {
    const rows = await prisma.notificationAdmin.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        typos: true,
        title: true,
        body: true,
        createdAt: true,
        isRead: true,
        receiverAdminId: true,
        senderUserId: true,
        senderUser: {
          select: {
            first_name: true,
            last_name: true,
          },
        },
        senderDriver: {
          select: {
            alias: true,
          },
        },
        senderAdminId: true,
        senderAdmin: {
          select: {
            email: true,
          },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      type: row.typos, // TyposNotification
      title: row.title,
      message: row.body ?? '',
      date: row.createdAt,
      read: row.isRead,
      relatedId: row.receiverAdminId ?? undefined,
      actorName: row.senderUser
        ? `${row.senderUser.first_name} ${row.senderUser.last_name}`
        : row.senderDriver
          ? (row.senderDriver.alias ?? row.senderDriver)
          : row.senderAdmin
            ? row.senderAdmin.email
            : undefined,
      rating: undefined,
    }));
  }

  async save(data: CreateNotificationAdminDto) {
    return prisma.notificationAdmin.create({
      data: {
        title: data.title,
        body: data.body,
        typos: data.type,
        isRead: false,
        senderUserId: data.senderUserId,
        senderDriverId: data.senderDriverId,
        senderAdminId: data.senderAdminId,
        receiverAdminId: data.receiverAdminId,
        systemGenerated: data.systemGenerated ?? false,
      },
    });
  }

  async read(adminId: string, id: string) {
    const admin = accountValid(adminId);
    const readMark = await prisma.notificationAdmin.update({
      where: { id },
      data: {
        isRead: true,
      },
    });

    return { 'message': true }
  }

}
