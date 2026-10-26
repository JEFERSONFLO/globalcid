import { Module } from "@nestjs/common";
import { CompanyController } from "./company.controller";
import { CompanyUseCase } from "src/aplication/use-cases/admin/company/company.use-case";
import { FileUploadModule } from "src/infrastructure/file-upload/file-upload.module";
import { PrismaCompanyRepository } from "src/infrastructure/persistence/prisma/admin/company/company.repository";
import { FirebaseModule } from "src/infrastructure/firebase/firebase.module";

@Module({
    imports:[FileUploadModule,FirebaseModule],
    controllers: [CompanyController],
    providers: [CompanyUseCase,PrismaCompanyRepository]
})
export class AdminCompanyModule { }