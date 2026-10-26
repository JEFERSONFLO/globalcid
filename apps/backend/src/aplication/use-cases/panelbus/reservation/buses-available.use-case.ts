import { Injectable } from "@nestjs/common";
import { CreateAvailable, UpdateAvailable } from "src/aplication/dtos/admin/bus-availability.dto";
import { PrismaBusesAvailableRepository } from "src/infrastructure/persistence/prisma/panelbus/reservation/buses-available.repository";

@Injectable()
export class BusesAvailableUseCase {
    constructor(
        private readonly busesavailablerepo: PrismaBusesAvailableRepository) { }


    async busreservationavailable(adminId: string, page: number, limit: number) {
        return this.busesavailablerepo.busreservationavailable(adminId, page, limit);
    }

    async busrecreateservationavailable(adminId: string, data: CreateAvailable) {
        return this.busesavailablerepo.busrecreateservationavailable(
            adminId,
            data,
        );
    }


    async busreditteservationavailable(adminId: string,data: UpdateAvailable,id: string,) {
        return this.busesavailablerepo.busreditteservationavailable(adminId,data,id,);
    }


    async busrdeleteteservationavailable(adminId: string, id: string) {
        return this.busesavailablerepo.busrdeleteteservationavailable(
            adminId,
            id,
        );
    }



}