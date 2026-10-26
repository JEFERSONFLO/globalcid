import { Module } from "@nestjs/common";
import { LayoutVehicleController } from "./layout.vehicle.controller";
import { LayoutvehicleUseCase } from "src/aplication/use-cases/panelbus/layout/layout.vehicle.use-case";
import { LayoutVehiclePrismaRepository } from "src/infrastructure/persistence/prisma/panelbus/layout/prisma.layout.vehicle.repository";

@Module({
    controllers:[LayoutVehicleController],
    providers:[LayoutvehicleUseCase,LayoutVehiclePrismaRepository]
})
export class PanelBusLayoutModule{}