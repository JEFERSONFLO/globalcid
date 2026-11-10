import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DriverRegistrationStep,
  DriverStatus,
  FaceStatus,
  Status,
  TyposNotification,
} from 'generated/prisma/client';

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
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { generateIndexId } from 'src/utils/generateIndexId';
import { PrismaNotificationAdminRepository } from '../../admin/notification-admin/notificationAdmin.repository';
import { PrismaScoreRepository } from '../score/score.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaRegisterDriverAccountRepository {
  constructor(
    private readonly scoreRepository: PrismaScoreRepository,
    private readonly firebaseService: FirebaseService,
    private readonly notificationAdminRepository: PrismaNotificationAdminRepository,
  ) {}

  private async reopenDriverReview(driverProfileId: string) {
    await prisma.driverProfile.updateMany({
      where: { id: driverProfileId, status: { not: DriverStatus.Pending } },
      data: { status: DriverStatus.Pending, rejectionReason: null, verifiedAt: null, reviewedBy: null },
    });
  }

  async stepupdate(id: string, step: DriverRegistrationStep) {
    return await prisma.driverProfile.update({
      where: { id },
      data: {
        step,
      },
    });
  }
  async stepPosition(accountId: string) {
    const user = await prisma.user.findUnique({
      where: { account_id: accountId },
      select: {
        id: true,
      },
    });
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: user?.id },
      select: {
        step: true,
      },
    });
    if (!driver) {
      return { step: 'PROFILE_INITIAL' };
    }
    return { step: driver.step };
  }

  async registerDriver(data: RegisterDriverDto): Promise<any> {
    const indexId = generateIndexId();
    const user = await prisma.user.findFirst({
      where: { account_id: data.iduser },
      select: {
        id: true,
        first_name: true,
        is_driver: true,
        account: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    });
    if (!user || user.account.status !== Status.Active) {
      throw new BadRequestException('Usuario no encontrado o no existe');
    }
    if (user.is_driver === true) {
      throw new BadRequestException('El usuario ya fue registrado como conductor');
    }
    const driver = await prisma.user.update({
      where: { id: user.id },
      data: {
        is_driver: true,
      },
    });
    const validatePerfilDriver = await prisma.user.findFirst({
      where: { id: driver.id },
      select: {
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });
    if (validatePerfilDriver?.driverProfile?.id) {
      throw new BadRequestException('el usuario ya cuenta con un perfil de conductor');
    }
    const driverProfile = await prisma.driverProfile.create({
      data: {
        userId: driver.id,
        status: DriverStatus.Pending,
        alias: data.alias,
        index_id: indexId,
        avatar: data.avatar,
      },
    });

    const driverId = user.account.id;
    const accountId = data?.iduser || '';
    await this.scoreRepository.createScoreDriver(accountId, driverProfile.id);
    return {
      statusCode: 200,
      message:
        'Tu registro como conductor fue exitoso, por favor espera a que sea revisado por un administrador de la plataforma',
      driverId,
    };
  }
  async createProfileDriverAccount(data: RegisterDriverDtoAccount): Promise<any> {
    return prisma.$transaction(async tx => {
      const user = await tx.user.findFirst({
        where: { account_id: data.iduser },
        select: {
          id: true,
          is_driver: true,
          driverProfile: { select: { id: true } },
          account: { select: { id: true, status: true } },
        },
      });

      if (!user || user.account.status !== Status.Active) {
        throw new BadRequestException('Usuario no encontrado o no existe');
      }
      if (user.is_driver || user.driverProfile) {
        throw new BadRequestException('El usuario ya fue registrado como conductor');
      }

      await tx.user.update({
        where: { id: user.id },
        data: { is_driver: true },
      });
      const driverProfile = await tx.driverProfile.create({
        data: {
          userId: user.id,
          status: DriverStatus.Pending,
          alias: data.alias,
          index_id: generateIndexId(),
          avatar: data.avatar,
          step: 'FACE_VERIFICATION',
        },
      });
      await tx.driverScore.create({
        data: {
          currentScore: 100,
          driverProfileId: driverProfile.id,
          lastPenaltyReason: null,
          updatedAt: new Date(),
        },
      });

      return {
        statusCode: 200,
        message:
          'Tu registro como conductor fue exitoso, por favor espera a que sea revisado por un administrador de la plataforma',
        driverId: user.account.id,
      };
    });
  }
  async faceGallery(data: FaceGalleryDto) {
    const user = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });
    if (!user) {
      throw new NotFoundException('el usuario no existe');
    }
    const driverProfileId = this.requireDriverProfileId(user);

    const existingFace = await prisma.driverFace.findFirst({
      where: { driverProfileId, type: data.type },
      orderBy: { createdAt: 'desc' },
    });
    if (existingFace && existingFace.status !== FaceStatus.Rejected) {
      throw new ConflictException('Esta fotografía no está rechazada');
    }
    const facedriver = existingFace
      ? await prisma.driverFace.update({
          where: { id: existingFace.id },
          data: {
            url: data.url || '',
            status: FaceStatus.Pending,
            rejectionReason: null,
          },
        })
      : await prisma.driverFace.create({
          data: {
            driverProfileId,
            type: data.type,
            url: data.url || '',
            status: FaceStatus.Pending,
          },
        });
    if (existingFace) {
      await this.reopenDriverReview(driverProfileId);
    }
    const faceTypes = await prisma.driverFace.findMany({
      where: { driverProfileId },
      select: { type: true },
    });
    const completedFaceTypes = new Set(faceTypes.map(photo => photo.type));
    if (!existingFace && ['FRONTAL', 'IZQUIERDA', 'DERECHA'].every(type => completedFaceTypes.has(type as any))) {
      await this.stepupdate(driverProfileId, 'VEHICLE');
    }
    return facedriver;
  }

  async addGalleryPhotos(data: GaleryPhotosDto): Promise<any> {
    const user = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        is_driver: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: {
                id: true,
              },
            },
          },
        },
        account: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!user || user.account.status !== Status.Active) {
      throw new BadRequestException('Usuario no encontrado o no existe');
    }

    const driverProfileId = this.requireDriverProfileId(user);
    const vehicleId = data.vehicleId || this.requireVehicleId(user);
    if (!user.driverProfile?.vehicles?.some(vehicle => vehicle.id === vehicleId)) {
      throw new BadRequestException('Vehículo no encontrado para este conductor');
    }

    const existingPhoto = await prisma.vehiclePhoto.findFirst({
      where: { vehicleId, type: data.type },
      orderBy: { createdAt: 'desc' },
    });
    if (existingPhoto && existingPhoto.status !== DriverStatus.Rejected) {
      throw new ConflictException('Esta fotografía no está rechazada');
    }
    if (existingPhoto) {
      await prisma.vehiclePhoto.update({
        where: { id: existingPhoto.id },
        data: {
          url: data.url || '',
          status: DriverStatus.Pending,
          rejectionReason: null,
        },
      });
      await this.reopenDriverReview(driverProfileId);
    } else {
      await prisma.vehiclePhoto.create({
        data: { vehicleId, url: data.url || '', type: data.type },
      });
    }
    const galleryTypes = await prisma.vehiclePhoto.findMany({
      where: { vehicleId },
      select: { type: true },
    });
    const completedGalleryTypes = new Set(galleryTypes.map(photo => photo.type));
    const requiredGalleryTypes = [
      'FRONT', 'BACK', 'LEFT_SIDE', 'RIGHT_SIDE', 'DASHBOARD',
      'FRONT_SEATS', 'REAR_SEATS', 'LICENSE_PLATE',
    ];
    if (!existingPhoto && requiredGalleryTypes.every(type => completedGalleryTypes.has(type as any))) {
      await this.stepupdate(driverProfileId, 'ROUTES_VEHICLE');
    }
    return { success: true };
  }

  async createVehicle(data: VehiclesDto) {
    const user = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        is_driver: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: {
                id: true,
              },
            },
          },
        },
        account: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!user || user.account.status !== Status.Active) {
      throw new BadRequestException('Usuario no encontrado o no existe');
    }
    const driverProfileId = this.requireDriverProfileId(user);

    const createVehicle = await prisma.vehicle.create({
      data: {
        ownerId: driverProfileId,
        brand: data.brand,
        model: data.model,
        plate: data.plate,
        seats: data.seats,
        color: data.color,
        year: data.year,
        floors: data.floors,
      },
    });
    await this.stepupdate(driverProfileId, 'SELECT_SEAT_VEHICLE');
    return createVehicle;
  }

  async uploadDocumentVehicle(data: UploadDocumentDto) {
    const user = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        is_driver: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: {
                id: true,
              },
            },
          },
        },
        account: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!user || user.account.status !== Status.Active) {
      throw new BadRequestException('Usuario no encontrado o no existe');
    }
    const driverProfileId = this.requireDriverProfileId(user);
    const vehicle = await prisma.vehicle.findFirst({
      where: { ownerId: driverProfileId, ...(data.vehicleId ? { id: data.vehicleId } : {}) },
    });
    if (!vehicle) {
      throw new BadRequestException('El usuario no tiene vehículos registrados');
    }
    const vehicleId = vehicle.id;
    const existingDocument = await prisma.vehicleDocument.findFirst({
      where: { vehicleId, type: data.type },
      orderBy: { createdAt: 'desc' },
    });
    if (existingDocument && existingDocument.status !== DriverStatus.Rejected) {
      throw new ConflictException('Este documento no está rechazado');
    }
    const createDocumentVehicle = existingDocument
      ? await prisma.vehicleDocument.update({
          where: { id: existingDocument.id },
          data: {
            fileUrl: data.fileUrl,
            ...(data.number ? { number: data.number } : {}),
            ...(data.validFrom ? { validFrom: data.validFrom } : {}),
            ...(data.validUntil ? { validUntil: data.validUntil } : {}),
            status: DriverStatus.Pending,
            rejectionReason: null,
          },
        })
      : await prisma.vehicleDocument.create({
          data: {
            vehicleId,
            type: data.type,
            number: data.number,
            validFrom: data.validFrom,
            validUntil: data.validUntil,
            fileUrl: data.fileUrl,
          },
        });
    if (existingDocument) {
      await this.reopenDriverReview(driverProfileId);
    }
    const documentTypes = await prisma.vehicleDocument.findMany({
      where: { vehicleId },
      select: { type: true },
    });
    const completedDocumentTypes = new Set(documentTypes.map(document => document.type));
    const requiredDocumentTypes = ['SOAT', 'LICENSE', 'PROPERTY_CARD', 'TECHNICAL_REVIEW'];
    if (!existingDocument && requiredDocumentTypes.every(type => completedDocumentTypes.has(type as any))) {
      await this.stepupdate(driverProfileId, 'VEHICLE_GALLERY');
    }
    return createDocumentVehicle;
  }

  async registerSeatsVehicle(data: RegisterSeatsDto) {
    const user = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        is_driver: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: { id: true },
            },
          },
        },
        account: { select: { status: true } },
      },
    });

    if (!user || user.account.status !== Status.Active) {
      throw new BadRequestException('Usuario no encontrado o no existe');
    }
    const driverProfileId = this.requireDriverProfileId(user);
    const vehicleId = this.requireVehicleId(user);

    // Validar duplicados antes de insertar
    const existingSeats = await prisma.seat.findMany({
      where: {
        vehicleId: vehicleId,
        seatIndex: { in: data.seats.map(s => s.seatIndex) },
      },
    });

    if (existingSeats.length > 0) {
      throw new BadRequestException(
        `Ya existen asientos con índices: ${existingSeats.map(s => s.seatIndex).join(', ')}`,
      );
    }

    // Crear múltiples asientos
    await prisma.seat.createMany({
      data: data.seats.map(seat => ({
        vehicleId: vehicleId,
        seatIndex: seat.seatIndex,
        position: seat.position,
        name: seat.name,
      })),
    });
    await this.stepupdate(driverProfileId, 'VEHICLE_DOCUMENTS');

    // Retornar los asientos creados
    return prisma.seat.findMany({
      where: { vehicleId },
      orderBy: { seatIndex: 'asc' },
    });
  }

  async registerSeatsVehicleV2(data: SeatLayoutDtoV2) {
    const user = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        is_driver: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: { id: true },
            },
          },
        },
        account: { select: { status: true } },
      },
    });

    if (!user || user.account.status !== Status.Active) {
      throw new BadRequestException('Usuario no encontrado o no existe');
    }
    const driverProfileId = this.requireDriverProfileId(user);
    const vehicleId = this.requireVehicleId(user);
    await prisma.$transaction(async tx => {
      if (data.seatv2?.length) {
        await tx.seat.createMany({
          data: data.seatv2.map(seat => ({
            vehicleId,
            svgSeatId: seat.seatSvgId,
            name: seat.name,
            key_svg: seat.key_svg,
          })),
        });
      }
    });
    await this.stepupdate(driverProfileId, 'VEHICLE_DOCUMENTS');
    // Retornar los asientos creados
    return prisma.seat.findMany({
      where: { vehicleId },
      orderBy: { seatIndex: 'asc' },
    });
  }
  async registerRoutesDriver(data: RoutesDriver) {
    console.log('--- Inicio registerRoutesDriver ---');
    console.log('Input data:', data);
    const account = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
        is_driver: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: { id: true },
            },
          },
        },
        account: { select: { status: true } },
      },
    });

    console.log('driver data', account);
    const driver = await prisma.driverProfile.findFirst({
      where: { userId: account?.id },
    });
    console.log('driver data', driver);
    if (!driver) {
      throw new BadGatewayException(
        'El conductor no existe. Por favor, regístrese como conductor antes de realizar esta acción.',
      );
    }

    const result = await prisma.driverRoute.createMany({
      data: data.routerId.map(routeId => ({
        driverId: driver.id,
        routeId,
      })),
      skipDuplicates: true,
    });
    const tokensAdmins = await prisma.adminSession.findMany({
      where: { isActive: true },
      select: {
        tokenfcm: true,
      },
    });

    // filtra nulos/vacíos
    const tokenFcmDriver = tokensAdmins.map(t => t.tokenfcm || '').filter(Boolean);

    const userData = await prisma.user.findFirst({
      where: { id: driver.userId },
      select: {
        first_name: true,
        last_name: true,
        driverProfile: {
          select: {
            alias: true,
            index_id: true,
            avatar: true,
          },
        },
      },
    });

    if (tokenFcmDriver.length > 0) {
      const firebaseNotifi = await this.firebaseService.sendNotificationToMany(tokenFcmDriver, {
        notification: {
          title: '📋 Revisión de nuevo conductor',
          body: `Nombre: ${userData?.first_name || ''} ${userData?.last_name || ''} | Alias: ${userData?.driverProfile?.alias || ''}`,
          imageUrl: userData?.driverProfile?.avatar || undefined,
        },
        data: {
          type: 'DriverVerific',
          driverId: String(driver.id),
          indexId: userData?.driverProfile?.index_id || '',
        },
      });
      console.log('firebaseNotifi', firebaseNotifi);
      await this.notificationAdminRepository.save({
        title: '📋 Revisión de nuevo conductor',
        body: `Nombre: ${userData?.first_name || ''} ${userData?.last_name || ''} | Alias: ${userData?.driverProfile?.alias || ''}`,
        type: TyposNotification.driver_verified,
        senderDriverId: driver.id,
        systemGenerated: true,
      });
    }
    await this.stepupdate(driver.id, 'COMPLETED');
    return {
      success: true,
      message: `${result.count} ruta${result.count === 1 ? '' : 's'} asignada${result.count === 1 ? '' : 's'} correctamente al conductor.`,
    };
  }

  private requireDriverProfileId(user: { driverProfile?: { id: string } | null }): string {
    if (!user.driverProfile?.id) {
      throw new BadRequestException('El usuario no tiene perfil de conductor');
    }
    return user.driverProfile.id;
  }

  private requireVehicleId(user: {
    driverProfile?: { vehicles?: Array<{ id: string }> } | null;
  }): string {
    const vehicleId = user.driverProfile?.vehicles?.[0]?.id;
    if (!vehicleId) {
      throw new BadRequestException('El usuario no tiene vehículos registrados');
    }
    return vehicleId;
  }
}
