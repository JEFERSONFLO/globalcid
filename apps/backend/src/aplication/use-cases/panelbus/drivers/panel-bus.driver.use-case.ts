import { Injectable } from "@nestjs/common";
import { CreateChoferDto, UpdateChoferDto } from "src/aplication/dtos/panelbus/company-tenant/chofer/chofer.dto";
import { PrismaDriverPanelBusRepository } from "src/infrastructure/persistence/prisma/panelbus/drivers/drivers.repository";

@Injectable()
export class DriverBusesUseCase {

    constructor(private readonly driverpanelbusrepository: PrismaDriverPanelBusRepository) { }

   async choferall(adminId: string) {
        return this.driverpanelbusrepository.choferall(adminId);
    }

    async choferCreate(adminId: string, data: CreateChoferDto) {
        return this.driverpanelbusrepository.choferCreate(adminId, data);
    }

    async choferUpdate(adminId: string, data: UpdateChoferDto, idChofer: string) {
        return this.driverpanelbusrepository.choferUpdate(adminId, data, idChofer);
    }

    async choferDelete(adminId: string, idChofer: string) {
        return this.driverpanelbusrepository.choferDelete(adminId, idChofer);
    }
}