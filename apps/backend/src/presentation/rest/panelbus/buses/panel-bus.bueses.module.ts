import { Module } from "@nestjs/common";
import { CompanyBusPermissionGuard } from "src/presentation/rest/common/guards/pabelbus/company-bus-permission.guard";
import { PanelBusesController } from "./buses.controller";
import { BusesUsecase } from "src/aplication/use-cases/panelbus/buses/buses.use-case";
import { PrismaBusesRepository } from "src/infrastructure/persistence/prisma/panelbus/buses/buses.repository";

@Module({
    controllers: [PanelBusesController],
    providers: [BusesUsecase,PrismaBusesRepository,CompanyBusPermissionGuard]
})
export class PanelBusBusesModule { }