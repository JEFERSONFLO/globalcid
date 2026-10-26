import { Module } from "@nestjs/common";
import { CompanyTenantController } from "./company.tenant.controller";
import { CompanyTenantUseCase } from "src/aplication/use-cases/panelbus/CompanyTenant/companyTenant.use-case";
import { PrismaCompanyTenantRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/company-tenant.repository";
import { PanelBusSubjectToModule } from "./subjectToCompany/panel-bus.subjectTo.module";

@Module({
    imports:[PanelBusSubjectToModule],
    controllers:[CompanyTenantController],
    providers:[CompanyTenantUseCase,PrismaCompanyTenantRepository]
})
export class PanelBusCompanyTenantModule{}