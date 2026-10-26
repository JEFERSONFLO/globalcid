import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { CashUseCase } from "src/aplication/use-cases/panelbus/CashRegister/Cash/Cash.use-case";
import { PrismaCashRepository } from "src/infrastructure/persistence/prisma/panelbus/cash-register/Cash/PrismaCash.repository";
import { PanelBusProvisorModule } from "../../facturadorprovisor/pabel-bus.provisor.module";
import { CashController } from "./cash.controller";

@Module({
    imports: [PanelBusProvisorModule, HttpModule],
    controllers: [CashController],
    providers: [CashUseCase, PrismaCashRepository]
})
export class PanelBusCashModule { }