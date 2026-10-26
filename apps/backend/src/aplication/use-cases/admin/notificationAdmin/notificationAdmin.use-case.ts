import { Injectable } from "@nestjs/common";
import { CreateNotificationAdminDto } from "src/aplication/dtos/admin/notification-admin/notification-admin.dto";
import { PrismaNotificationAdminRepository } from "src/infrastructure/persistence/prisma/admin/notification-admin/notificationAdmin.repository";

@Injectable()
export class NotificationAdminUseCase {
    constructor(private readonly NotificationAdminRepository: PrismaNotificationAdminRepository) { }

    async execute(): Promise<any> {
        return this.NotificationAdminRepository.findAll()

    }
    async save(data: CreateNotificationAdminDto) {
        return this.NotificationAdminRepository.save(data)
    }

    async read(adminId: string, id: string) {
        return this.NotificationAdminRepository.read(adminId, id)
    }
}