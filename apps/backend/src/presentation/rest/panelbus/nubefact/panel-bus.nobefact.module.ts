import { Module } from "@nestjs/common";
import { ElectronicbillingController } from "./electronicbilling.controller";
import { ElectronicbillingUseCase } from "src/aplication/use-cases/panelbus/CompanyTenant/electronicbilling/electronicbilling.use-case";
import { PrismaElectronicbillingRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/electronic-billing/electronicbilling.repository";

@Module({
    controllers: [ElectronicbillingController],
    providers: [ElectronicbillingUseCase, PrismaElectronicbillingRepository]
})
export class PanelBusNubefactModule { }