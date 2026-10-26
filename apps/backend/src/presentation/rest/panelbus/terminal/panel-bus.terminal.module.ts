
import { Module } from "@nestjs/common";
import { PanelBusTerminalController } from "./terminal.controller";
import { PanelBusTerminalUseCase } from "src/aplication/use-cases/panelbus/terminal/terminal.use-case";
import { PrismaPanelBusTerminalRepository } from "src/infrastructure/persistence/prisma/panelbus/terminal/terminal.repository";
import { PanelBusProvisorModule } from "../facturadorprovisor/pabel-bus.provisor.module";
import { HttpModule } from "@nestjs/axios";
import { CompanyTerminalPermissionGuard } from "src/presentation/rest/common/guards/pabelbus/company-terminal-permission.guard";

@Module({

    imports: [PanelBusProvisorModule, HttpModule],
    controllers: [PanelBusTerminalController],
    providers: [PanelBusTerminalUseCase, PrismaPanelBusTerminalRepository, CompanyTerminalPermissionGuard]
})
export class PanelBusTerminalModule { }