import { Injectable } from '@nestjs/common';

import { VehicleRepository } from 'src/domain/repositories/app/vehicle/vehicle.repositiry';
import { VehicleQueryDto } from 'src/infrastructure/dto/vehicle-query.dto';
import { prisma } from 'src/lib/prisma';
import { convertScoreToStars } from 'src/utils/driver.utils';
@Injectable()
export class PrismaVehicleRepository implements VehicleRepository {


  async availableVehicles(limit?: number, offset?: number) {
    const trips = await prisma.trip.findMany({
      where: {
        seatsAvailable: {
          gt: 0,
        },
      },
      orderBy: {
        driver: {
          driverScore: {
            currentScore: 'desc',
          },
        },
      },
      ...(limit !== undefined && { take: limit }),
      ...(offset !== undefined && { skip: offset }),
      select: {
        id: true,
        priceMin: true,
        priceRange: true,
        destino: true,
        driver: {
          select: {
            user: {
              select: {
                id: true,
                account_id: true,
                first_name: true,
                last_name: true,
                avatar: true,
                driverProfile: {
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return trips;
  }
  async findAll(query: VehicleQueryDto) {
    const { limit, offset, routerId } = query;

    if (!routerId) {
      throw new Error('routerId es requerido');
    }
    const driverRoutes = await prisma.driverRoute.findMany({
      where: {
        routeId: routerId,
        isPreferred: true,
        driver: {
          trips: {
            none: { status: 'InProgress' },
            some: { status: 'Available', agreedPrice: { gt: 0 } },
          },
          vehicles: {
            some: { seatsInfo: { some: { isAvailable: true } } },
          },
        },
      },
      include: {
        driver: {
          include: {
            driverScore: {
              select: { currentScore: true },
            },
            trips: {
              select: {
                seatsAvailable: true,
                status: true,
                agreedPrice: true,
              },
            },
            user: {
              select: {
                account: {
                  select: {
                    id: true,
                  },
                },
              },
            },
            vehicles: true,
          },
        },
      },
    });

    if (!driverRoutes.length) return [];

    // Normalizar la salida al formato deseado
    const vehicles = driverRoutes
      .flatMap((dr) => dr.driver.vehicles)
      .slice(offset ?? 0, limit ? (offset ?? 0) + limit : undefined);

    return vehicles.map((vehicle) => {
      // Buscar el driver que es dueño de este vehículo
      const owner = driverRoutes.find((dr) =>
        dr.driver.vehicles.some((v) => v.id === vehicle.id),
      )?.driver;

      const trips = owner?.trips || [];
      const activeTrips = trips.filter(
        (trip) => trip.status === 'Available' || trip.status === 'InProgress',
      );

      const totalAvailableSeats =
        activeTrips.length > 0
          ? activeTrips.reduce(
            (sum, trip) => sum + (trip.seatsAvailable || 0),
            0,
          )
          : (vehicle.seats ?? 0);

      const currentScore = owner?.driverScore?.currentScore ?? 0;
      const starRating = convertScoreToStars(currentScore);

      const pricedTrip = trips.find(
        (trip) => trip.status === 'Available' && trip.agreedPrice != null,
      );

      return {
        ...vehicle,
        farePerSeat: pricedTrip?.agreedPrice == null ? null : Number(pricedTrip.agreedPrice),
        owner: {
          id: owner?.user.account.id,
          driverScore: { currentScore: starRating },
          alias: owner?.alias ?? '',
          avatar: owner?.avatar ?? '',
        },
        totalAvailableSeats,
      };
    });
  }

  async availableVehiclesForRoute(routeId: string) {
    return prisma.driverRoute.findMany({
      where: {
        routeId,
      },
      select: {
        driver: {
          select: {
            id: true,
            user: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
              },
            },
          },
        },
      },
    });
  }

  async getVehiclePictures(vehicleId: string) {
    const pictures = await prisma.vehiclePhoto.findMany({
      where: { vehicleId: vehicleId },
      select: {
        id: true,
        url: true,
      },
    });
    return { data: { pictures } };
  }

  async getVehicleDetailsSeats(vehicleId: string) {
    const vehicle = await prisma.vehicle.findMany({
      where: { ownerId: vehicleId },
      select: {
        id: true,
      },
    });
    const vahicleId = vehicle[0].id;
    const seats = await prisma.seat.findMany({
      where: { vehicleId: vahicleId },
      select: {
        id: true,
        seatIndex: true,
        isAvailable: true,
        position: true,
      },
    });
    return seats;
  }

  async getVehicleDetailsSeatsV2(vehicleId: string) {
    const vehicle = await prisma.vehicle.findMany({
      where: { ownerId: vehicleId },
      select: {
        id: true,
      },
    });
    const vahicleId = vehicle[0].id;
    const seats = await prisma.seat.findMany({
      where: { vehicleId: vahicleId },
      select: {
        id: true,
        name: true,
        svgSeatId: true,
        key_svg: true,
        isAvailable: true,
      },
    });
    const svgId = seats?.[0]?.svgSeatId;

    if (!svgId) {
      throw new Error("No svgSeatId provided");
    }
    const svgLayout = await prisma.svgFloor.findFirst({
      where: {
        seats: {
          some: {
            id: svgId,
          },
        },
      },
      select: {
        id: true,
        svgMarkup: true,
      },
    });
    return { seats, svgLayout };
  }
}
