import { Module } from "@nestjs/common";
import { DevicesController } from "./devices.controller";
import { DevicesUseCase } from "src/aplication/use-cases/app/devices/devices.use-case";
import { PrismaDevicesRepository } from "src/infrastructure/persistence/prisma/app/devices/devices.repository";

@Module({
    controllers:[DevicesController],
    providers:[DevicesUseCase,PrismaDevicesRepository]
})
export class AppDevicesModule{}