import { Module } from "@nestjs/common";
import { DriversBusesController } from "./drivers.controller";
import { DriverBusesUseCase } from "src/aplication/use-cases/panelbus/drivers/panel-bus.driver.use-case";
import { PrismaDriverPanelBusRepository } from "src/infrastructure/persistence/prisma/panelbus/drivers/drivers.repository";

@Module({
    controllers: [DriversBusesController],
    providers:[DriverBusesUseCase,PrismaDriverPanelBusRepository]
})
export class PanelBusDriverModule { }