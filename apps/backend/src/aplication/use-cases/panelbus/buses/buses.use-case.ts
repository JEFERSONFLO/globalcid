import { Injectable } from "@nestjs/common";
import { BusStatus } from "generated/prisma/enums";
import { CreateBusDto, CreateBusServiceDto, EditBusDto } from "src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case";
import { PrismaBusesRepository } from "src/infrastructure/persistence/prisma/panelbus/buses/buses.repository";

@Injectable()
export class BusesUsecase {
    constructor(
        private readonly busesrepo: PrismaBusesRepository
    ) { }

    async listBuses(adminId: string, page: number, limit: number, routeId?: string) {
        return this.busesrepo.listBuses(adminId, page, limit, routeId);
    }

    async createBus(adminId: string, data: CreateBusDto) {
        return this.busesrepo.createBus(adminId, data);
    }

    async createBusService(adminId: string, data: CreateBusServiceDto) {
        return this.busesrepo.createBusService(adminId, data);
    }

    async editBus(adminId: string, busId: string, data: EditBusDto) {
        return this.busesrepo.editBus(adminId, busId, data);
    }


    async deleteBus(adminId: string, busId: string) {
        return this.busesrepo.deleteBus(adminId, busId );
    }


    async setBusStatus(adminId: string, busId: string, status: BusStatus) {
        return this.busesrepo.setBusStatus(adminId, busId, status);
    }

    async deleteBusService(adminId: string, serviceId: string, busId: string) {
        return this.busesrepo.deleteBusService(
            adminId,
            serviceId,
            busId,
        );
    }




}