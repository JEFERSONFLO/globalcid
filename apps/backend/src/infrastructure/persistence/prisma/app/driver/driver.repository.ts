import {
  BadGatewayException,
  NotFoundException,
  Injectable
} from '@nestjs/common';
import {
  RoutesDriver
} from 'src/aplication/dtos/app/driver/register-driver.dto';
import { DriverRepository } from 'src/domain/repositories/app/driver/driver.repository';
import { prisma } from 'src/lib/prisma';
import { convertScoreToStars } from 'src/utils/driver.utils';
import { PrismaScoreRepository } from '../score/score.repository';
@Injectable()
export class PrismaDriverRepository implements DriverRepository {

  constructor(
    private readonly scoreRepository: PrismaScoreRepository,
    /*  private readonly routesRepository: PrismaRoutesRepository */
  ) { }

  /*   async registerDriver(
      accountId: string,
      data: RegisterDriverDto,
    ): Promise<any> {
      const user = await this.prisma.user.findFirst({
        where: { account_id: accountId },
        select: {
          id: true,
          first_name: true,
          is_driver: true,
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
      if (user.is_driver === true) {
        throw new BadRequestException(
          'El usuario ya fue registrado como conductor',
        );
      }
      const driver = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          is_driver: true,
        },
      });
      const validatePerfilDriver = await this.prisma.user.findFirst({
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
      const driverProfile = await this.prisma.driverProfile.create({
        data: {
          userId: driver.id,
          status: DriverStatus.Pending,
        },
      });
  
      await this.prisma.driverDocument.create({
        data: {
          driverId: driverProfile.id,
          type: data.typeDocument,
          number: data.documentNumber,
             url: data.documentUrl,
        },
      });
      const vehicle = await this.prisma.vehicle.create({
        data: {
          ownerId: driverProfile.id,
          brand: data.brand,
          model: data.model,
          plate: data.plate,
          seats: data.seats,
          type: data.type,
          floors: data.floors,
          color: data.color,
        },
      });
      const seatData = data.seatsInfo.map((seat) => ({
        seatIndex: seat.seatIndex,
        position: seat.position,
        vehicleId: vehicle.id,
      }));
  
      await this.prisma.seat.createMany({
        data: seatData,
      });
      const driverId = driverProfile.id;
         await this.prisma.driverRoute.createMany({
           data: data.routerId.map(routeId => ({
             driverId,
             routeId,
           })),
         });
  
      await this.scoreRepository.createScoreDriver(accountId, driverId);
      return {
        statusCode: 200,
        message:
          'Tu registro como conductor fue exitoso, por favor espera a que sea revisado por un administrador de la plataforma',
        driverId,
      };
    } */
  async registerRoutesDriver(data: RoutesDriver) {
    const driver = await prisma.driverProfile.findFirst({
      where: { id: data.driverId },
    });

    if (!driver) {
      throw new BadGatewayException(
        'El conductor no existe. Por favor, regístrese como conductor antes de realizar esta acción.',
      );
    }

    const result = await prisma.driverRoute.createMany({
      data: data.routerId.map((routeId) => ({
        driverId: data.driverId || '',
        routeId,
      })),
      skipDuplicates: true,
    });

    return {
      success: true,
      message: `${result.count} ruta${result.count === 1 ? '' : 's'} asignada${result.count === 1 ? '' : 's'} correctamente al conductor.`,
    };
  }

  /* async addGalleryPhotos(
    accountId: string,
    data: GaleryPhotosDto,
  ): Promise<any> {
    const user = await this.prisma.user.findFirst({
      where: { account_id: accountId },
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

    await this.prisma.vehiclePhoto.createMany({
      data:
        data.urls?.map((url) => ({
          vehicleId: user?.driverProfile?.vehicles[0].id || '',
          url,
        })) ?? [],
    });

    return { success: true };
  } */

  async driverDetails(idDriver: string, accountId: string) {
    const [driver, completedTripsCount] = await Promise.all([
      prisma.driverProfile.findFirst({
        where: { id: idDriver },
        select: {
          id: true,
          alias: true,
          avatar: true,
          user: {
            select: {
              first_name: true,
              last_name: true,
              avatar: true,
              account: {
                select: {
                  email: true,
                  phone: true,
                  id: true,
                },
              },
            },
          },
          driverScore: {
            select: {
              id: true,
              currentScore: true,
            },
          },
          trips: {
            where: { status: 'Available' },
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { agreedPrice: true },
          },
          vehicles: {
            select: {
              id: true,
              brand: true,
              model: true,
              plate: true,
              seats: true,
              type: true,
              year: true,
              color: true,
              floors: true,
              seatsInfo: true,
              photos: {
                select: {
                  id: true,
                  url: true,
                  description: true,
                },
              },
            },
          },
        },
      }),
      prisma.trip.count({
        where: {
          driverId: idDriver,
          status: 'Completed',
        },
      }),
    ]);

    const score = driver?.driverScore?.currentScore ?? 0;
    const starRating = convertScoreToStars(score)
    const vehiclesWithFormattedSoat =
      driver?.vehicles.map((vehicle) => {

        return {
          ...vehicle,
        };
      }) ?? [];

    return {
      ...driver,
      vehicles: vehiclesWithFormattedSoat,
      completedTripsCount,
      farePerSeat: driver?.trips?.[0]?.agreedPrice == null
        ? null : Number(driver.trips[0].agreedPrice),
      starRating, // ⭐ Ej: 4.6
      online: 'online',
    };
  }

  async getDriverProfile(accountId: string) {
    const user = await prisma.user.findUnique({
      where: { account_id: accountId },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        avatar: true,
        account: {
          select: {
            id: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        driverProfile: {
          select: {
            id: true,
            status: true,
            rejectionReason: true,
            faces: {
              orderBy: { createdAt: 'asc' },
              select: {
                id: true,
                type: true,
                url: true,
                status: true,
                rejectionReason: true,
              },
            },
            vehicles: {
              select: {
                id: true,
                brand: true,
                model: true,
                plate: true,
                seats: true,
                type: true,
                year: true,
                color: true,
                floors: true,
                seatsInfo: false,
                photos: {
                  orderBy: { createdAt: 'asc' },
                  select: {
                    id: true,
                    url: true,
                    description: true,
                    type: true,
                    status: true,
                    rejectionReason: true,
                  },
                },
                documents: {
                  orderBy: { createdAt: 'asc' },
                  select: {
                    id: true,
                    type: true,
                    number: true,
                    fileUrl: true,
                    validFrom: true,
                    validUntil: true,
                    status: true,
                    rejectionReason: true,
                  },
                },
              },
            },
            mpAccount: {
              select: {
                id: true,
              }
            },
            driverScore: {
              select: {
                id: true,
                currentScore: true,
              },
            },
          },
        },
      },
    });
    const score = user?.driverProfile?.driverScore?.currentScore ?? 0;
    const starRating = Math.round((score / 100) * 5 * 10) / 10; // 0 a 5 estrellas, redondeo a 1 decimal

    return {
      ...user,
      starRating,
    };
  }

  async getDriverNotifications(accountId: string) {
    const user = await prisma.user.findUnique({
      where: { account_id: accountId },
    });
    const userId = user?.id;
    const driver = await prisma.driverProfile.findFirst({
      where: { userId: userId },
    });
    const notification = await prisma.notification.findMany({
      where: { receiverDriverId: driver?.id },
      select: {
        id: true,
        title: true,
        body: true,
        type: true,
        isRead: true,
        senderUser: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar: true,
            account: {
              select: {
                id: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        createdAt: true,
      },
    });
    return notification;
  }
  async driverme(accountId: string) {
    const driver = await this.getDriverProfile(accountId);
    if (!driver?.driverProfile) {
      throw new NotFoundException('Perfil de conductor no encontrado');
    }
    return driver;
  }
}
