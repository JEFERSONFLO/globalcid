import { Module } from "@nestjs/common";
import { VehicleUseCase } from "src/aplication/use-cases/app/vehicle/vehicle.use-case";
import { PrismaVehicleRepository } from "src/infrastructure/persistence/prisma/app/vehicle/vehicle.repository";
import { VehicleController } from "./vehicle.controller";
@Module({
    imports: [],
    controllers: [VehicleController],
    providers: [VehicleUseCase, PrismaVehicleRepository],
    exports:[VehicleUseCase]
})
export class AppVehicleModule { }