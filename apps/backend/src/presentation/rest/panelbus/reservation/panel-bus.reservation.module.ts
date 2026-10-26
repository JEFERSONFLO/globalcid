import { Module } from "@nestjs/common";
import { BusesAvailableController } from "./buses-available.controller";
import { BusesAvailableUseCase } from "src/aplication/use-cases/panelbus/reservation/buses-available.use-case";
import { PrismaBusesAvailableRepository } from "src/infrastructure/persistence/prisma/panelbus/reservation/buses-available.repository";

@Module({
    controllers: [BusesAvailableController],
    providers: [BusesAvailableUseCase,PrismaBusesAvailableRepository]
})
export class PanelBusReservationModule { }