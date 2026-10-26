import { Module } from "@nestjs/common";
import { AuthDashboardBusUseCase } from "src/aplication/use-cases/panelbus/DashaboardBus/Auth/Auth.DashboardBus.use-case";
import { JwtConfigModule } from "src/infrastructure/auth/jwt-config.module";
import { EmailModule } from "src/infrastructure/email/email.module";
import { PrismaAuthDashboardBusRepository } from "src/infrastructure/persistence/prisma/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository";
import { AuthDashboardBusController } from "./auth.dashboard.bus.controller";

@Module({
    imports:[JwtConfigModule,EmailModule],
    controllers:[AuthDashboardBusController],
    providers:[AuthDashboardBusUseCase,PrismaAuthDashboardBusRepository]
})
export class PanelBusAuthModule { }