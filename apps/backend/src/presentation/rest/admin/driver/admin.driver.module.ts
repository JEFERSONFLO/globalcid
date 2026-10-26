import { Module } from "@nestjs/common";
import { DriverAdminController } from "./driver.admin.controller";
import { DriverAdminUseCase } from "src/aplication/use-cases/admin/driver/driver.admin.use-case";
import { PrismaDriverAdminRepository } from "src/infrastructure/persistence/prisma/admin/driver/driver.admin.repository";
import { DriverValidController } from "./driver-valid.controller";
import { DriverValidUseCase } from "src/aplication/use-cases/app/driver/driver/driver-valid.use-case";
import { PrismaDriverValidRepository } from "src/infrastructure/persistence/prisma/app/driver/driver-valid.repository";
import { FirebaseModule } from "src/infrastructure/firebase/firebase.module";

@Module({
    imports: [FirebaseModule],
    controllers: [DriverAdminController, DriverValidController],
    providers: [DriverAdminUseCase, PrismaDriverAdminRepository, DriverValidUseCase, PrismaDriverValidRepository]
})
export class AdminDriverModule { }