import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DriverStatus, FaceStatus, Status, TyposNotification } from 'generated/prisma/client';

import { RegisterDriverRepository } from 'src/domain/repositories/app/driver/register-driver.repository';
import { PrismaScoreRepository } from '../score/score.repository';
import {
  RegisterDriverDto,
  RegisterDriverDtoAccount,
} from 'src/aplication/dtos/app/driver/no-account/register-driver.dto';
import { generateIndexId } from 'src/utils/generateIndexId';
import { FaceGalleryDto } from 'src/aplication/dtos/app/driver/no-account/galery-face.driver.dto';
import { GaleryPhotosDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.photos.driver.dto';
import { VehiclesDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.dto';
import { UploadDocumentDto } from 'src/aplication/dtos/app/driver/no-account/upload.document.driver.dto';
import { RoutesDriver } from 'src/aplication/dtos/app/driver/register-driver.dto';
import {
  RegisterSeatsDto,
  SeatDto,
} from 'src/aplication/dtos/app/driver/no-account/register-seat.dto';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { NotificationAdminUseCase } from 'src/aplication/use-cases/admin/notificationAdmin/notificationAdmin.use-case';
import { PrismaNotificationAdminRepository } from '../../admin/notification-admin/notificationAdmin.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaRegisterDriverRepository
  implements RegisterDriverRepository {
  constructor(
    private readonly scoreRepository: PrismaScoreRepository,
    private readonly firebaseService: FirebaseService,
    private readonly notificationAdminRepository: PrismaNotificationAdminRepository,
  ) { }
  async registerDriver(data: RegisterDriverDto): Promise<any> {
    let indexId = generateIndexId();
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
      throw new BadRequestException(
        'El usuario ya fue registrado como conductor',
      );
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
      throw new BadRequestException(
        'el usuario ya cuenta con un perfil de conductor',
      );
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
  async createProfileDriverAccount(
    data: RegisterDriverDtoAccount,
  ): Promise<any> {
    let indexId = generateIndexId();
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
      throw new BadRequestException(
        'El usuario ya fue registrado como conductor',
      );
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
      throw new BadRequestException(
        'el usuario ya cuenta con un perfil de conductor',
      );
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

    const facedriver = await prisma.driverFace.create({
      data: {
        driverProfileId: user.driverProfile?.id || '',
        type: data.type,
        url: data.url || '',
        status: FaceStatus.Pending,
        updatedAt: new Date(),
      },
    });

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

    if (!user?.driverProfile?.vehicles.length) {
      throw new BadRequestException(
        'El usuario no tiene vehículos registrados',
      );
    }

    await prisma.vehiclePhoto.create({
      data: {
        vehicleId: user?.driverProfile?.vehicles[0].id || '',
        url: data.url || '',
        type: data.type,
      },
    });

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

    const createVehicle = await prisma.vehicle.create({
      data: {
        ownerId: user.driverProfile?.id || '',
        brand: data.brand,
        model: data.model,
        plate: data.plate,
        seats: data.seats,
        color: data.color,
        year: data.year,
        floors: data.floors,
      },
    });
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

    const createDocumentVehicle = await prisma.vehicleDocument.create({
      data: {
        vehicleId: data.vehicleId || '',
        type: data.type,
        number: data.number,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        fileUrl: data.fileUrl,
      },
    });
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

    // Verificar que el vehículo pertenece al conductor
    const vehicleExists = user.driverProfile?.vehicles.some(
      (v) => v.id === data.vehicleId,
    );
    if (!vehicleExists) {
      throw new BadRequestException('El vehículo no pertenece al conductor');
    }

    // Validar duplicados antes de insertar
    const existingSeats = await prisma.seat.findMany({
      where: {
        vehicleId: data.vehicleId,
        seatIndex: { in: data.seats.map((s) => s.seatIndex) },
      },
    });

    if (existingSeats.length > 0) {
      throw new BadRequestException(
        `Ya existen asientos con índices: ${existingSeats
          .map((s) => s.seatIndex)
          .join(', ')}`,
      );
    }

    // Crear múltiples asientos
    const result = await prisma.seat.createMany({
      data: data.seats.map((seat) => ({
        vehicleId: data.vehicleId || '',
        seatIndex: seat.seatIndex,
        position: seat.position,
        name: seat.name,
      })),
    });

    // Retornar los asientos creados
    return prisma.seat.findMany({
      where: { vehicleId: data.vehicleId },
      orderBy: { seatIndex: 'asc' },
    });
  }

  async registerRoutesDriver(data: RoutesDriver) {
    console.log('--- Inicio registerRoutesDriver ---2222222222222');
    console.log('Input data:', data);
    const account = await prisma.user.findFirst({
      where: { account_id: data.driverId },
      select: {
        id: true,
      },
    });
    const driver = await prisma.driverProfile.findFirst({
      where: { userId: account?.id },
    });

    if (!driver) {
      throw new BadGatewayException(
        'El conductor no existe. Por favor, regístrese como conductor antes de realizar esta acción.',
      );
    }

    const result = await prisma.driverRoute.createMany({
      data: data.routerId.map((routeId) => ({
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
    const tokenFcmDriver = tokensAdmins
      .map(t => t.tokenfcm || '')
      .filter(Boolean);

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
      await this.firebaseService.sendNotificationToMany(tokenFcmDriver, {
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
      await this.notificationAdminRepository.save({
        title: '📋 Revisión de nuevo conductor',
        body: `Nombre: ${userData?.first_name || ''} ${userData?.last_name || ''} | Alias: ${userData?.driverProfile?.alias || ''}`,
        type: TyposNotification.Alert,
        senderDriverId: driver.id,
        systemGenerated: true,
      });
    }

    return {
      success: true,
      message: `${result.count} ruta${result.count === 1 ? '' : 's'} asignada${result.count === 1 ? '' : 's'} correctamente al conductor.`,
    };
  }
}
