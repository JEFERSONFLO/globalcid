import { Injectable } from '@nestjs/common';
import { VehicleQueryDto } from 'src/infrastructure/dto/vehicle-query.dto';
import { PrismaVehicleRepository } from 'src/infrastructure/persistence/prisma/app/vehicle/vehicle.repository';
@Injectable()
export class VehicleUseCase {
  constructor(private readonly VehicleRepository: PrismaVehicleRepository) { }

  async findAll(query: VehicleQueryDto) {
    return this.VehicleRepository.findAll(query);
  }
  async availableVehicles(limit?: number, offset?: number) {
    return this.VehicleRepository.availableVehicles(limit, offset);
  }

  async availableVehiclesForRoute(routeId: string) {
    return this.VehicleRepository.availableVehiclesForRoute(routeId);
  }

  async getVehiclePictures(vehicleId: string) {
    return this.VehicleRepository.getVehiclePictures(vehicleId);
  }
  async getVehicleDetailsSeats(vehicleId: string) {
    return this.VehicleRepository.getVehicleDetailsSeats(vehicleId);
  }
   async getVehicleDetailsSeatsV2(vehicleId: string) {
    return this.VehicleRepository.getVehicleDetailsSeatsV2(vehicleId);
  }
}
