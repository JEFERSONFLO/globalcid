import { Module } from "@nestjs/common";
import { ClientsController } from "./client.controller";
import { ClientsUseCase } from "src/aplication/use-cases/panelbus/CashRegister/Clients/Client.use-case";
import { PrismaClientsRepository } from "src/infrastructure/persistence/prisma/panelbus/cash-register/Clients/PrismaClient.repository";

@Module({
    controllers: [ClientsController],
    providers: [ClientsUseCase, PrismaClientsRepository],
})
export class PanelBusClientModule { }