import { Module } from "@nestjs/common";
import { UserManagementController } from "./user.management.controller";
import { UsersController } from "./users.me.controller";
import { UsersUseCase } from "src/aplication/use-cases/panelbus/CompanyTenant/users/Users.use-case";
import { PrismaUsersRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/users/users.repository";
import { FileUploadModule } from "src/infrastructure/file-upload/file-upload.module";
import { EmailModule } from "src/infrastructure/email/email.module";
import { PrismaUserManagementRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/users/user.management.repository";
import { UserManagementUseCase } from "src/aplication/use-cases/panelbus/CompanyTenant/users/user.management.use-case";
import { NotificationModule } from "src/presentation/sse/sse.notification.module";

@Module({
    imports: [EmailModule, FileUploadModule,NotificationModule],
    controllers: [UserManagementController, UsersController],
    providers: [UsersUseCase, PrismaUsersRepository,
        UserManagementUseCase, PrismaUserManagementRepository]
})
export class PanelBusUserModule { }