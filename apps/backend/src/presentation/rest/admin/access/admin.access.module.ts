import { Module } from "@nestjs/common";
import { AccessAdminController } from "./access.controller";
import { AccessUseCase } from "src/aplication/use-cases/admin/access/access.use-case";
import { PrismaAccessRepository } from "src/infrastructure/persistence/prisma/admin/access/prismaaccess.repository";

@Module({
    controllers:[AccessAdminController],
    providers:[AccessUseCase,PrismaAccessRepository]
})
export class AdminAccessModule{}