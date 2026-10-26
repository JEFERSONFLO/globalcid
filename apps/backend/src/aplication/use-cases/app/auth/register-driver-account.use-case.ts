import { BadRequestException, Injectable } from '@nestjs/common';
import { FaceGalleryDto } from 'src/aplication/dtos/app/driver/no-account/galery-face.driver.dto';
import {
  RegisterDriverDto,
  RegisterDriverDtoAccount,
} from 'src/aplication/dtos/app/driver/no-account/register-driver.dto';
import {
  RegisterSeatsDto,
  SeatLayoutDtoV2,
} from 'src/aplication/dtos/app/driver/no-account/register-seat.dto';
import { UploadDocumentDto } from 'src/aplication/dtos/app/driver/no-account/upload.document.driver.dto';
import { VehiclesDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.dto';
import { GaleryPhotosDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.photos.driver.dto';
import { RoutesDriver } from 'src/aplication/dtos/app/driver/register-driver.dto';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { PrismaRegisterDriverAccountRepository } from 'src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository';

const DRIVER_IMAGE_MIMETYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
];

@Injectable()
export class RegisterDriverAccountUseCase {
  constructor(
    private readonly RegisterDriverAccountRepository: PrismaRegisterDriverAccountRepository,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async stepPosition(accountId: string) {
    return this.RegisterDriverAccountRepository.stepPosition(accountId);
  }

  async registerDriver(data: RegisterDriverDto): Promise<any> {
    return this.RegisterDriverAccountRepository.registerDriver(data);
  }
  async createProfileDriverAccount(
    data: RegisterDriverDtoAccount,
    file: Express.Multer.File,
    accountId: string,
  ): Promise<unknown> {
    this.ensureFile(file);
    const driverPath = this.driverPath(accountId);
    data.iduser = accountId;
    data.avatar = await this.fileUploadService.uploadGeneric(file, {
      mimetypesAllowed: DRIVER_IMAGE_MIMETYPES,
      remotePath: `${driverPath.remote}/Avatar/`,
      visibility: 'public',
      fileNameGenerator: (_uploadedFile, extension) => `avatar-${Date.now()}${extension}`,
    });

    return this.persistUploaded(`${driverPath.remote}/Avatar/`, data.avatar, () =>
      this.RegisterDriverAccountRepository.createProfileDriverAccount(data),
    );
  }

  async faceGallery(data: FaceGalleryDto, file: Express.Multer.File, accountId: string) {
    this.ensureFile(file);
    const driverPath = this.driverPath(accountId);
    data.driverId = accountId;
    data.url = await this.fileUploadService.uploadGeneric(file, {
      mimetypesAllowed: DRIVER_IMAGE_MIMETYPES,
      remotePath: `${driverPath.remote}/DriverFace/`,
      visibility: 'private',
      fileNameGenerator: (_uploadedFile, extension) =>
        `${data.type}-face-${Date.now()}${extension}`,
    });

    return this.persistUploaded(`${driverPath.remote}/DriverFace/`, data.url, () =>
      this.RegisterDriverAccountRepository.faceGallery(data),
    );
  }

  async addGalleryPhotos(
    data: GaleryPhotosDto,
    file: Express.Multer.File,
    accountId: string,
  ): Promise<unknown> {
    this.ensureFile(file);
    const driverPath = this.driverPath(accountId);
    data.driverId = accountId;
    data.url = await this.fileUploadService.uploadGeneric(file, {
      mimetypesAllowed: DRIVER_IMAGE_MIMETYPES,
      remotePath: `${driverPath.remote}/Vehicles/Photos/`,
      visibility: 'public',
      fileNameGenerator: (_uploadedFile, extension) => `vahicle-${Date.now()}${extension}`,
    });

    return this.persistUploaded(`${driverPath.remote}/Vehicles/Photos/`, data.url, () =>
      this.RegisterDriverAccountRepository.addGalleryPhotos(data),
    );
  }

  async createVehicle(data: VehiclesDto) {
    return this.RegisterDriverAccountRepository.createVehicle(data);
  }

  async uploadDocumentVehicle(
    data: UploadDocumentDto,
    file: Express.Multer.File,
    accountId: string,
  ) {
    this.ensureFile(file);
    const driverPath = this.driverPath(accountId);
    data.driverId = accountId;
    data.fileUrl = await this.fileUploadService.uploadGeneric(file, {
      mimetypesAllowed: DRIVER_IMAGE_MIMETYPES,
      remotePath: `${driverPath.remote}/Vehicles/Documents/`,
      visibility: 'private',
      fileNameGenerator: (_uploadedFile, extension) =>
        `${data.type}-document-${Date.now()}${extension}`,
    });

    return this.persistUploaded(`${driverPath.remote}/Vehicles/Documents/`, data.fileUrl, () =>
      this.RegisterDriverAccountRepository.uploadDocumentVehicle(data),
    );
  }
  async registerRoutesDriver(data: RoutesDriver) {
    return this.RegisterDriverAccountRepository.registerRoutesDriver(data);
  }

  async registerSeatsVehicle(data: RegisterSeatsDto) {
    return this.RegisterDriverAccountRepository.registerSeatsVehicle(data);
  }
  async registerSeatsVehicleV2(data: SeatLayoutDtoV2) {
    return this.RegisterDriverAccountRepository.registerSeatsVehicleV2(data);
  }

  private ensureFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No se recibió archivo');
    }
  }

  private driverPath(accountId: string) {
    if (!/^[A-Za-z0-9-]+$/.test(accountId)) {
      throw new BadRequestException('Identificador de cuenta inválido');
    }
    return {
      remote: `/Files/User/${accountId}/Driver`,
    };
  }

  private async persistUploaded<T>(
    remotePath: string,
    publicUrl: string,
    persist: () => Promise<T>,
  ): Promise<T> {
    try {
      return await persist();
    } catch (error) {
      try {
        await this.fileUploadService.removeUploadedFile(remotePath, publicUrl);
      } catch {
        // Preserve the persistence error; cleanup is best-effort compensation.
      }
      throw error;
    }
  }
}
