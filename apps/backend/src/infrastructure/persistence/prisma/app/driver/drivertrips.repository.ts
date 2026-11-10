import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { StatusTrip } from 'generated/prisma/client';
import { AssignPointDto } from 'src/aplication/dtos/app/driver/assign-point.dto';
import { RoutesPreferred } from 'src/aplication/dtos/app/driver/routers.dto';
import { DrivertripRepository } from 'src/domain/repositories/app/driver/drivertrip.repository';
import { prisma } from 'src/lib/prisma';



import { accountValidUser } from 'src/utils/admin-utils';
import { convertScoreToStars } from 'src/utils/driver.utils';
export type ReservationDto = {
  id: string[];
  externalName: string;
};

@Injectable()
export class PrismaDrivertripsRepository implements DrivertripRepository {

  async currentFarePerSeat(accountId: string) {
    const driver = await prisma.driverProfile.findFirst({
      where: { user: { account_id: accountId } },
      select: { id: true },
    });
    if (!driver) throw new ForbiddenException('No tienes perfil de conductor');

    const trip = await prisma.trip.findFirst({
      where: { driverId: driver.id, status: StatusTrip.Available },
      select: {
        id: true,
        agreedPrice: true,
        reservations: {
          where: { status: { in: ['PENDING', 'ACCEPTED'] } },
          select: { id: true },
          take: 1,
        },
      },
    });
    return {
      tripId: trip?.id ?? null,
      farePerSeat: trip?.agreedPrice == null ? null : Number(trip.agreedPrice),
      canEdit: !trip || trip.reservations.length === 0,
    };
  }

  async setFarePerSeat(accountId: string, farePerSeat: number) {
    if (
      !Number.isFinite(farePerSeat) ||
      farePerSeat <= 0 ||
      farePerSeat > 99999999 ||
      Math.abs(Math.round(farePerSeat * 100) - farePerSeat * 100) > 0.000001
    ) {
      throw new BadRequestException('La tarifa debe ser un importe positivo con máximo dos decimales');
    }

    const driver = await prisma.driverProfile.findFirst({
      where: { user: { account_id: accountId } },
      select: { id: true, status: true },
    });
    if (!driver || driver.status !== 'Approved') {
      throw new ForbiddenException('Solo un conductor aprobado puede fijar tarifas');
    }

    // Reutiliza el viaje disponible; no crea tablas ni modifica Route.costPerSeat.
    const trip = await this.createAndFindAvailableTrip(driver.id);
    return prisma.$transaction(async (tx) => {
      const current = await tx.trip.findUnique({
        where: { id: trip.id },
        select: {
          id: true,
          status: true,
          driverId: true,
          reservations: {
            where: { status: { in: ['PENDING', 'ACCEPTED'] } },
            select: { id: true },
            take: 1,
          },
        },
      });
      if (!current || current.driverId !== driver.id || current.status !== StatusTrip.Available) {
        throw new ConflictException('El viaje ya no está disponible');
      }
      if (current.reservations.length) {
        throw new ConflictException('No puedes cambiar la tarifa mientras haya reservas pendientes o aceptadas');
      }
      const updated = await tx.trip.update({
        where: { id: current.id },
        data: { agreedPrice: farePerSeat.toFixed(2) },
        select: { id: true, agreedPrice: true },
      });
      return {
        tripId: updated.id,
        farePerSeat: Number(updated.agreedPrice),
        canEdit: true,
      };
    }, { isolationLevel: 'Serializable' });
  }

  async historyTrip(
    accountId: string,
    filters: { status?: StatusTrip; limit?: number; offset?: number },
  ) {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
    });

    if (!account) {
      throw new NotFoundException(
        'El usuario no fue encontrado, por favor de comunicarse con administración.',
      );
    }

    const driver = await prisma.driverProfile.findFirst({
      where: { userId: account.id },
    });

    if (!driver) {
      throw new ForbiddenException(
        'No cuentas con permisos o cuenta de conductor para realizar esta acción.',
      );
    }

    const trips = await prisma.trip.findMany({
      where: {
        driverId: driver.id,
        ...(filters.status ? { status: filters.status } : {}), // un solo estado
      },
      take: filters.limit ?? 20, // default 20
      skip: filters.offset ?? 0,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        tripNumber: true,
        status: true,
        createdAt: true,
        rating: true,
        reservations: {
          select: {
            id: true,
            seatsReserved: true,
            status: true,
            route: {
              select: {
                id: true,
                origin: true,
                destination: true,
              },
            },
          },
        },
      },
    });

    const tripsWithPassengers = trips.map((trip) => {
      const totalPassengers = trip.reservations.reduce((acc, res) => {
        return res.status === 'ACCEPTED' ? acc + res.seatsReserved : acc;
      }, 0);
      const rating = convertScoreToStars(trip.rating || 0);

      return {
        ...trip,
        totalPassengers,
        rating,
      };
    });

    return tripsWithPassengers;
  }

  async findAll(query: any): Promise<any> { }

  async getDriverTripsRequest(accountId: string) { }

  async driverValid(accountId: string) {
    // Buscamos el usuario
    const user = await prisma.user.findFirst({
      where: { account_id: accountId },
    });

    // Si no existe usuario, devolvemos noaccount directamente
    if (!user) {
      return { status: 'noaccount' };
    }

    // Buscamos el perfil de driver
    const driverStatus = await prisma.driverProfile.findFirst({
      where: { userId: user.id },
      select: { status: true, step: true, },
    });

    // Si no existe perfil de driver, devolvemos noaccount
    if (!driverStatus) {
      return { status: 'noaccount' };
    }

    // Si existe, devolvemos el status real
    return driverStatus;
  }
  async pendingDriver() {
    const driver = await prisma.driverProfile.findMany({
      select: {
        id: true,
        index_id: true,
        avatar: true,
        alias: true,
        status: true,
        user: {
          select: {
            id: true,
            index_id: true,
            is_driver: true,
            account: {
              select: {
                email: true,
              },
            },
          },
        },
      },
    });

    return driver;
  }
  async pendingDriverId(id: string) {
    const driver = await prisma.driverProfile.findUnique({
      where: { id },
      select: {
        id: true,
        index_id: true,
        avatar: true,
        alias: true,
        createdAt: true,
        verifiedAt: true,
        reviewedBy: true,
        status: true,
        user: {
          select: {
            id: true,
            index_id: true,
            first_name: true,
            last_name: true,
            dni: true,
            avatar: true,
            created_at: true,
            is_driver: true,
            account: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
        faces: {
          select: {
            id: true,
            type: true,
            url: true,
            status: true,
            rejectionReason: true,
            createdAt: true,
          },
        },
        vehicles: {
          select: {
            id: true,
            model: true,
            brand: true,
            year: true,
            plate: true,
            color: true,
            documents: {
              select: {
                id: true,
                type: true,
                number: true,
                validFrom: true,
                validUntil: true,
                fileUrl: true,
                createdAt: true,
                rejectionReason: true,
                status: true,
              },
            },
            photos: {
              select: {
                id: true,
                type: true,
                description: true,
                createdAt: true,
                url: true,
                status: true,
                rejectionReason: true,
              },
            },
          },
        },
      },
    });

    return driver;
  }

  async seatMe(accountId: string) {
    const user = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });

    const vehicle = await prisma.vehicle.findFirst({
      where: { ownerId: user?.driverProfile?.id },
    });
    const seats = await prisma.seat.findMany({
      where: { vehicleId: vehicle?.id },
    });
    return seats;
  }

  async routestMe(accountId: string) {
    const user = await prisma.user.findFirst({
      where: { account_id: accountId }, // importante: filtrar por accountId
      select: {
        id: true,
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!user?.driverProfile?.id) {
      return []; // sin perfil de conductor no hay rutas
    }

    const rutas = await prisma.driverRoute.findMany({
      where: { driverId: user.driverProfile.id },
      select: {
        assignedAt: true,
        isPreferred: true,
        route: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        isPreferred: 'desc',
      },
    });

    return rutas.map((r, index) => ({
      key: index + 1,
      ...r,
    }));
  }

  async RoutePreferred(accountId: string, data: RoutesPreferred) {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!account) {
      throw new NotFoundException(
        'El usuario no fue encontrado, por favor de comunicarse con administración.',
      );
    }

    await prisma.driverRoute.updateMany({
      where: {
        driverId: account.driverProfile?.id,
        NOT: { routeId: data.id },
      },
      data: { isPreferred: false },
    });

    await prisma.driverRoute.update({
      where: {
        driverId_routeId: {
          driverId: account.driverProfile?.id!,
          routeId: data.id,
        },
      },
      data: { isPreferred: true },
    });
    return { ssucees: true };
  }

  async reservationDriver(accountId: string, data: ReservationDto) {
    if (!data?.id || data.id.length === 0) {
      throw new Error('No seats selected for reservation');
    }

    if (!data.externalName || data.externalName.trim() === '') {
      throw new Error('External name is required');
    }

    // Buscar driver con vehículos y rutas preferidas
    const account = await prisma.user.findUnique({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: {
          select: {
            id: true,
            vehicles: {
              select: { id: true },
            },
            routes: {
              where: { isPreferred: true },
              select: {
                routeId: true,
              },
            },
          },
        },
      },
    });

    if (!account?.driverProfile?.id) {
      throw new Error('Driver not found');
    }

    const driverId = account.driverProfile.id;

    // ✅ OBTENER O CREAR TRIP ACTIVO (ÚNICO PUNTO)
    const activeTrip = await this.createAndFindAvailableTrip(driverId);

    const tripId = activeTrip.id;

    // Determinar routeId
    const preferredRoute = account.driverProfile.routes[0]?.routeId;
    const routeId =
      activeTrip.reservations[0]?.routeId ?? preferredRoute;

    if (!routeId) {
      throw new Error('Route not found for reservation');
    }

    // Crear la reserva
    const reservation = await prisma.reservation.create({
      data: {
        tripId,
        externalName: data.externalName,
        seatsReserved: data.id.length,
        status: 'ACCEPTED',
        routeId,
        reservedSeats: {
          create: data.id.map((seatId) => ({ seatId })),
        },
      },
      include: {
        reservedSeats: true,
      },
    });

    const vehicleId = account.driverProfile.vehicles[0].id;

    // Marcar asientos como no disponibles
    await prisma.seat.updateMany({
      where: {
        id: { in: data.id },
        vehicleId,
      },
      data: {
        isAvailable: false,
      },
    });

    return reservation;
  }

  async createAndFindAvailableTrip(driverId: string) {
    return prisma.$transaction(
      async (tx) => {
        const existing = await tx.trip.findFirst({
          where: {
            driverId,
            status: StatusTrip.Available,
          },
          select: {
            id: true,
            reservations: { select: { routeId: true } },
          },
        });

        if (existing) return existing;

        const counter = await tx.tripCounter.upsert({
          where: { driverId },
          update: { lastNumber: { increment: 1 } },
          create: { driverId, lastNumber: 1 },
        });

        return tx.trip.create({
          data: {
            driverId,
            status: StatusTrip.Available,
            tripNumber: String(counter.lastNumber).padStart(5, '0'),
          },
          select: {
            id: true,
            reservations: { select: { routeId: true } },
          },
        });
      },
      { isolationLevel: 'Serializable' }
    );
  }

  async assignpoint(accountId: string, data: AssignPointDto) {
    const account = await accountValidUser(accountId);
    const userId = account.users[0]?.id;

    if (!userId) throw new ForbiddenException('Cuenta sin usuario asociado.');

    const driver = await prisma.driverProfile.findFirst({
      where: { userId },
      select: { id: true },
    });

    if (!driver?.id) throw new ForbiddenException('Conductor no encontrado.');

    // Construye objeto de actualización solo con campos definidos
    const updateData: any = {};
    if (data.destinationAddress) updateData.destinationAddress = data.destinationAddress;
    if (data.destinationStreetName) updateData.destinationStreetName = data.destinationStreetName;
    if (data.originAddress) updateData.originAddress = data.originAddress;
    if (data.originStreetName) updateData.originStreetName = data.originStreetName;

    const routerDriver = await prisma.driverRoute.update({
      where: { driverId_routeId: { driverId: driver.id, routeId: data.id } },
      data: updateData,
    });

    return routerDriver;
  }




  async getpoint(accountId: string, routeId: string) {

    const account = await accountValidUser(accountId)
    const userId = account.users[0]?.id;
    if (!userId) {
      throw new ForbiddenException('Cuenta sin usuario asociado.');
    }
    const driver = await prisma.driverProfile.findFirst({
      where: { userId },
      select: {
        id: true,
      },
    });
    const driverId = driver?.id;
    const routerDriver = await prisma.driverRoute.findFirst(
      {
        where: { driverId: driverId!, routeId },
        select: {
          destinationAddress: true,
          destinationStreetName: true,
          originAddress: true,
          originStreetName: true
        }
      },
    )
    return routerDriver
  }

}
