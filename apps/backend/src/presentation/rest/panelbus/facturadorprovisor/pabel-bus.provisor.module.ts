import { Module } from "@nestjs/common";
import { PrismaFacturadorprovisorRepository } from "src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository";
import { ProvisorController } from "./provisor.controller";
import { FacturadorprovisorUseCase } from "src/aplication/use-cases/panelbus/facturador-provisor/facturador-provisor.use-case";
import { HttpModule } from "@nestjs/axios";

@Module({
    imports:[HttpModule],
    controllers:[ProvisorController],
    providers:[FacturadorprovisorUseCase,PrismaFacturadorprovisorRepository],
    exports:[PrismaFacturadorprovisorRepository]
})
export class PanelBusProvisorModule{}