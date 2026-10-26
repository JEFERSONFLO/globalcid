import { Module } from "@nestjs/common";
import { PabelBusCompanyController } from "./pabel-bus.company.controller";
import { PabelBusCompanyUseCase } from "src/aplication/use-cases/panelbus/company/company.use-case";
import { PrismaPabelBusCompanyRepository } from "src/infrastructure/persistence/prisma/panelbus/company/panel-bus.company.repository";
import { FileUploadModule } from "src/infrastructure/file-upload/file-upload.module";

@Module({
    imports: [FileUploadModule],
    controllers: [PabelBusCompanyController],
    providers: [PabelBusCompanyUseCase, PrismaPabelBusCompanyRepository],
    exports: []
})
export class PanelBusCompanyModule { }