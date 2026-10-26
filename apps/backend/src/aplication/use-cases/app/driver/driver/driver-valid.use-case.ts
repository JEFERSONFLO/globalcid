import { Injectable } from "@nestjs/common";
import { DriverValid, DriverValidGeneral } from "src/aplication/dtos/app/driver/driver-valid.dto";
import { PrismaDriverValidRepository } from "src/infrastructure/persistence/prisma/app/driver/driver-valid.repository";
@Injectable()
export class DriverValidUseCase {
  constructor(private readonly driverValidRepository: PrismaDriverValidRepository) { }


  async validFace(adminId: string, data: DriverValid) {
    return this.driverValidRepository.validFace(adminId, data)
  }

  async validDocument(adminId: string, data: DriverValid) {
    return this.driverValidRepository.validDocument(adminId, data)
  }

  async validVehiclePhotos(adminId: string, data: DriverValid) {
    return this.driverValidRepository.validVehiclePhotos(adminId, data)
  }

  async validDriverGeneral(adminId: string, data: DriverValidGeneral) {
    return this.driverValidRepository.validDriverGeneral(adminId, data)
  }
}