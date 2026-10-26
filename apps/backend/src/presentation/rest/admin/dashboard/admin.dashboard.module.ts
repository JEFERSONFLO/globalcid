import { forwardRef, Module } from "@nestjs/common";
import { FileUploadModule } from "src/infrastructure/file-upload/file-upload.module";
import { PrismaPaymentRepository } from "src/infrastructure/persistence/prisma/app/trip/Payment.repository";
import { AdminAdmModule } from "../admin/admin.adm.module";
import { DashboardAdminController } from "./dashboard.admin.controller";

@Module({
    imports: [FileUploadModule, AdminAdmModule
    ],
    controllers: [DashboardAdminController],
    providers: [PrismaPaymentRepository],
    exports: [PrismaPaymentRepository]
})
export class AdminDashboardModule { }