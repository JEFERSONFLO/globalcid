import { Module } from "@nestjs/common";
import { AccessController } from "./access.controller";
import { PanelBusAccessUseCase } from 'src/aplication/use-cases/panelbus/access/panel-bus.access.use-case';
import { PrismaPanelBusAccessRepository } from "src/infrastructure/persistence/prisma/panelbus/access/prisma.panel-bus.access.repository";

@Module({
    controllers:[AccessController],
    providers:[PanelBusAccessUseCase,PrismaPanelBusAccessRepository]
})
export class PanelBusAccessModule{}