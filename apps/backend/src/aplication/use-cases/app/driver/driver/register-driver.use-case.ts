import { Injectable } from '@nestjs/common';
import { FaceGalleryDto } from 'src/aplication/dtos/app/driver/no-account/galery-face.driver.dto';
import {
  RegisterDriverDto,
  RegisterDriverDtoAccount,
} from 'src/aplication/dtos/app/driver/no-account/register-driver.dto';
import {
  RegisterSeatsDto,
  SeatDto,
} from 'src/aplication/dtos/app/driver/no-account/register-seat.dto';
import { UploadDocumentDto } from 'src/aplication/dtos/app/driver/no-account/upload.document.driver.dto';
import { VehiclesDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.dto';
import { GaleryPhotosDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.photos.driver.dto';
import { RoutesDriver } from 'src/aplication/dtos/app/driver/register-driver.dto';
import { PrismaRegisterDriverRepository } from 'src/infrastructure/persistence/prisma/app/driver/register-driver.repository';

@Injectable()
export class RegisterDriverUseCase {
  constructor(
    private readonly registerDriverRepository: PrismaRegisterDriverRepository,
  ) {}

  async registerDriver(data: RegisterDriverDto): Promise<any> {
    return this.registerDriverRepository.registerDriver(data);
  }
  async createProfileDriverAccount(
    data: RegisterDriverDtoAccount,
  ): Promise<any> {
    return this.registerDriverRepository.createProfileDriverAccount(data);
  }

  async faceGallery(data: FaceGalleryDto) {
    return this.registerDriverRepository.faceGallery(data);
  }
  async addGalleryPhotos(data: GaleryPhotosDto): Promise<any> {
    return this.registerDriverRepository.addGalleryPhotos(data);
  }

  async createVehicle(data: VehiclesDto) {
    return this.registerDriverRepository.createVehicle(data);
  }

  async uploadDocumentVehicle(data: UploadDocumentDto) {
    return this.registerDriverRepository.uploadDocumentVehicle(data);
  }
  async registerRoutesDriver(data: RoutesDriver) {
    return this.registerDriverRepository.registerRoutesDriver(data);
  }

  async registerSeatsVehicle(data: RegisterSeatsDto) {
    return this.registerDriverRepository.registerSeatsVehicle(data);
  }
}
