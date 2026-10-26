import { Module } from "@nestjs/common";
import { AdminDevicesUseCase } from "src/aplication/use-cases/admin/devices/admin.devices.use-case";
import { PrismaAdminDevicesRepository } from "src/infrastructure/persistence/prisma/admin/devices/admin.devices.repository";
import { AdminDevicesController } from "./admin.devices.controller";

@Module ({
    controllers:[AdminDevicesController],
    providers:[AdminDevicesUseCase,PrismaAdminDevicesRepository]
})
export class AdminDevicesModule {}