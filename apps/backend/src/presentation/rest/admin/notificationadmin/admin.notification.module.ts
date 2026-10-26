import { Module } from "@nestjs/common";
import { NotificationAdminController } from "./notificationadmin.controller";
import { NotificationAdminUseCase } from "src/aplication/use-cases/admin/notificationAdmin/notificationAdmin.use-case";
import { PrismaNotificationAdminRepository } from "src/infrastructure/persistence/prisma/admin/notification-admin/notificationAdmin.repository";

@Module({
    controllers:[NotificationAdminController],
    providers:[NotificationAdminUseCase,PrismaNotificationAdminRepository]
})
export class AdminNotificationModule{}