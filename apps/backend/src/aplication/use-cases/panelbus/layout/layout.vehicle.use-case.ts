import { Injectable } from "@nestjs/common";
import { CreateSvgLayoutDto } from "src/aplication/dtos/panelbus/layout/layout.svg.dto";
import { LayoutVehiclePrismaRepository } from "src/infrastructure/persistence/prisma/panelbus/layout/prisma.layout.vehicle.repository";

@Injectable()
export class LayoutvehicleUseCase {
    constructor(private readonly layoutrepo: LayoutVehiclePrismaRepository) { }

    async layout( type?: string) {
        return this.layoutrepo.layout(type)
    }

    async create(data: CreateSvgLayoutDto) {
        return this.layoutrepo.create(data);
    }

    async layoutbyId(id: string) {
        return this.layoutrepo.layoutbyId(id)
    }
}