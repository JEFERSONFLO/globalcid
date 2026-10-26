import { Module } from "@nestjs/common";
import { CompanyBusPermissionGuard } from "src/presentation/rest/common/guards/pabelbus/company-bus-permission.guard";
import { SubjecttocompanyController } from "./subject.to.company.controller";
import { SubjectToCompanyUseCase } from "src/aplication/use-cases/panelbus/CompanyTenant/subjectToCompany/subjectToCompany.use-case";
import { HttpModule } from "@nestjs/axios";
import { PrismaSubjectToCompanyRepository } from "src/infrastructure/persistence/prisma/CompanyTenant/subjectToCompany/subjectToCompany.repository";
import { PanelBusProvisorModule } from "../../facturadorprovisor/pabel-bus.provisor.module";

@Module({
    imports:[HttpModule,PanelBusProvisorModule],
    controllers:[SubjecttocompanyController],
    providers:[SubjectToCompanyUseCase,PrismaSubjectToCompanyRepository,CompanyBusPermissionGuard],
    exports:[SubjectToCompanyUseCase]
})
export class PanelBusSubjectToModule{}