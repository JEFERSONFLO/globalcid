import { Injectable } from "@nestjs/common";
import { CreateNotificationAdminDto, CreateNotificationCompanyTenantDto } from "src/aplication/dtos/admin/notification-admin/notification-admin.dto";
import { PrismaNotificationsCompanyTenantRepository } from "src/infrastructure/persistence/prisma/panelbus/notifications-company-tenant/notificationsCompanyTenant.repository";

@Injectable()
export class NotificationsCompanyTenantUseCase {
    constructor(private readonly notificationsCompanyTenantRepository: PrismaNotificationsCompanyTenantRepository) { }

    async execute(adminId:string): Promise<any> {
        return this.notificationsCompanyTenantRepository.findAll(adminId)
    }

    async read(adminId: string, id: string) {
        return this.notificationsCompanyTenantRepository.read(adminId, id)
    }

    async save(data: CreateNotificationCompanyTenantDto) {
        return this.notificationsCompanyTenantRepository.save(data)
    }
}