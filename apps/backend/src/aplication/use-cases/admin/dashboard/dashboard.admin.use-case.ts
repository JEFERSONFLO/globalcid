import { Injectable } from "@nestjs/common";
import { PrismaDashboardAdminRepository } from "src/infrastructure/persistence/prisma/admin/dashboard/dashboard.admin.repository";
@Injectable()
export class DashboardAdminUseCase {
    constructor(private readonly dashboardAdminRepository: PrismaDashboardAdminRepository) { }

    async cardsdata(accountId: string): Promise<any> {
        return this.dashboardAdminRepository.cardsdata(accountId);
    }
}