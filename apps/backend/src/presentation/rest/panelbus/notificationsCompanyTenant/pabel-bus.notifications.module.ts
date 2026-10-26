import { Module } from "@nestjs/common";
import { NotificationsCompanyTenantController } from "./notifications.company.tenant.controller";
import { NotificationsCompanyTenantUseCase } from "src/aplication/use-cases/panelbus/notificationsCompanyTenant/notificationsCompanyTenant.use-case";
import { PrismaNotificationsCompanyTenantRepository } from "src/infrastructure/persistence/prisma/panelbus/notifications-company-tenant/notificationsCompanyTenant.repository";

@Module({
    controllers: [NotificationsCompanyTenantController],
    providers: [NotificationsCompanyTenantUseCase, PrismaNotificationsCompanyTenantRepository]
})
export class PanelBusNotificationsModule { }