import { Module } from "@nestjs/common";
import { SunatController } from "./sunat.controller";
import { SunatUseCase } from "src/aplication/use-cases/sunat/sunat.use-case";
import { PanelBusProvisorModule } from "../panelbus/facturadorprovisor/pabel-bus.provisor.module";
import { HttpModule } from '@nestjs/axios';

@Module({
    imports:[HttpModule,PanelBusProvisorModule],
    controllers:[SunatController],
    providers:[SunatUseCase]
})
export class SunatModule{}