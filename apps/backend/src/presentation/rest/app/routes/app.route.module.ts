import { Module } from "@nestjs/common";
import { RouteController } from "./route.controller";
import { RouteUseCase } from "src/aplication/use-cases/app/routes/route.use-case";
import { PrismaRouteRepository } from "src/infrastructure/persistence/prisma/app/routes/prisma.routes.repository";

@Module({
    controllers: [RouteController],
    providers: [RouteUseCase,PrismaRouteRepository]
})
export class AppRouteModule { }