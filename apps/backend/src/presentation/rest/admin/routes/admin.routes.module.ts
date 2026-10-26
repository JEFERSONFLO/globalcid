import { Module } from "@nestjs/common";
import { RoutesController } from "./routes.controller";
import { RoutesUseCase } from "src/aplication/use-cases/admin/routes/routes.use-case";
import { PrismaRoutesRepository } from "src/infrastructure/persistence/prisma/admin/routes/routes.repository";

@Module({
    controllers: [RoutesController],
    providers: [RoutesUseCase, PrismaRoutesRepository]
})
export class AdminRoutesModule { }