import { Module } from "@nestjs/common";
import { LocationController } from "./location.controller";
import { LocationUseCase } from "src/aplication/use-cases/app/location/location.use-case";
import { PrismaLocationRepository } from "src/infrastructure/persistence/prisma/app/location/location.repository";

@Module({
    controllers: [LocationController],
    providers: [LocationUseCase, PrismaLocationRepository]
})
export class AppLocationModule { }