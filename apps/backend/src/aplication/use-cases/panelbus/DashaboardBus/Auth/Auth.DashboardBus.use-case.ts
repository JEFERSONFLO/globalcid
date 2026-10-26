import { Injectable } from "@nestjs/common";
import { LoginDto } from 'src/aplication/dtos/panelbus/dashboard-bus/auth/login.dto';
import { PrismaAuthDashboardBusRepository } from "src/infrastructure/persistence/prisma/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository";

@Injectable()
export class AuthDashboardBusUseCase {
    constructor(private readonly authDashboardBusRepository: PrismaAuthDashboardBusRepository) { }

    async excute(
        logindto: LoginDto,
        ipAddress?: string,
        userAgent?: string,
    ): Promise<any> {
   
        const login = await this.authDashboardBusRepository.login(
            logindto,
            ipAddress,
            userAgent,
        );
        return login;
    }

    async validateAdminToken(token: string) {
        return this.authDashboardBusRepository.validateAdminToken(token);
    }

    async logoutAdmin(token: string) {
        return this.authDashboardBusRepository.logoutAdmin(token)
    }

}
