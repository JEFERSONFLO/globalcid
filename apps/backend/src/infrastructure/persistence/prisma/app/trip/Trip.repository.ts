import {
  BadGatewayException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ReservationStatus, RideStatus, StatusTrip } from 'generated/prisma/client';
import {
  TripDetailsDto,
  VehiclePhotosDto,
} from 'src/aplication/dtos/app/trip/tripdetails.dto';
import { runTripInterface } from 'src/aplication/interfaces/app/trips/runtrip.interface';
import { TripRepository } from 'src/domain/repositories/app/trip/Trip.repository';
import { convertScoreToStars } from 'src/utils/driver.utils';
import { PrismaPaymentRepository } from './Payment.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaTripRepository implements TripRepository {

  constructor(
    private readonly paymentRepository: PrismaPaymentRepository

  ) { }
  async findAll(): Promise<any> {
    const trips = await prisma.trip.findMany({
      where: {
        seatsAvailable: {
          not: null,
          gt: 0,
        },
      },
      select: {
        destino: true,
        seatsAvailable: true,
      },
    });

    const grouped = trips.reduce(
      (acc, trip) => {
        const destino = trip.destino ?? 'SIN_DESTINO';
        const seatsAvailable = trip.seatsAvailable ?? 0;

        if (!acc[destino]) {
          acc[destino] = {
            endLocation: destino,
            autos: 0,
            seatsAvailable: 0,
          };
        }

        acc[destino].autos += 1;
        acc[destino].seatsAvailable += seatsAvailable;

        return acc;
      },
      {} as Record<
        string,
        { endLocation: string; autos: number; seatsAvailable: number }
      >,
    );

    return Object.values(grouped);
  }

  async mytrips(accountId: string,
    status?: ReservationStatus,
    rideStatus?: RideStatus): Promise<any> {
    const account = await prisma.user.findUnique({
      where: { account_id: accountId },
    });

    if (!account) {
      throw new BadGatewayException(
        'usuario no encontrado, por favor comunicarse con la administración',
      );
    }

    const reservation = await prisma.reservation.findMany({
      where: {
        passengerId: account.id,
        ...(status && { status }),
        ...(rideStatus && {
          rideStatus,
        }),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        seatsReserved: true,
        creditUsed: true,
        status: true,
        rideStatus: true,
        createdAt: true,
        rating: true,
        route: {
          select: {
            id: true,
            origin: true,
            destination: true,
            costPerSeat: true,
          },
        },
        trip: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            rating: true,
            driver: {
              select: {
                id: true,
                alias: true,
                avatar: true,
                user: {
                  select: { first_name: true, last_name: true, avatar: true },
                },
                vehicles: { select: { brand: true, model: true } },
                driverScore: { select: { currentScore: true } },
              },
            },
          },
        },
      },
    });

    console.log('historial de lo que trae los viajes', reservation);

    const Historys = reservation.map((r) => {
      const currentScore = r?.trip?.driver?.driverScore?.currentScore || 0;
      const totalCost = Number(r.creditUsed ?? 0);
      const ratingReservation = convertScoreToStars(r.rating!);
      return {
        ...r,
        ratingReservation,
        totalCost,
        route: r.route ? {
          ...r.route,
          costPerSeat: r.seatsReserved ? totalCost / r.seatsReserved : 0,
        } : null,
        trip: {
          ...r.trip,
          driver: {
            ...r.trip?.driver,
            driverScore: {
              currentScore,
              stars: convertScoreToStars(currentScore),
            },
          },
        },
      };
    });

    return { data: { Historys } };
  }

  async runTrip(accountId: string, data: runTripInterface) {
    const trip = await prisma.trip.findUnique({
      where: { id: data.TripId },
      select: {
        id: true,
        driverId: true,
        reservations: {
          select: {
            passenger: {
              select: {
                account: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    if (!trip) {
      throw new NotFoundException("El viaje no existe");
    }

    const user = await prisma.user.findUnique({
      where: { account_id: accountId },
      select: {
        driverProfile: { select: { id: true } },
      },
    });

    if (!user?.driverProfile) {
      throw new ForbiddenException("No tienes un perfil de conductor asociado");
    }

    if (user.driverProfile.id !== trip.driverId) {
      throw new ForbiddenException("No tienes autorización para este viaje");
    }

    await prisma.trip.update({
      where: { id: trip.id },
      data: { status: StatusTrip.InProgress },
    });

    await this.paymentRepository.driverPaymentcreate(
      user.driverProfile.id,
      trip.id,
    );

    return {
      tripId: trip.id,
      passengerIds: trip.reservations
        .map((r) => r.passenger?.account.id)
        .filter(Boolean),
    };
  }

  async completed(accountId: string, data: runTripInterface) {
    const trip = await prisma.trip.findUnique({
      where: { id: data.TripId, status: 'InProgress' },
      select: {
        id: true,
        driver: { select: { id: true } },
        reservations: {
          select: {
            passenger: {
              select: { id: true, account: { select: { id: true } } },
            },
          },
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('El viaje no existe o aun no se ha iniciado');
    }

    const user = await prisma.user.findUnique({
      where: { account_id: accountId },
      select: { driverProfile: { select: { id: true } } },
    });

    if (!user?.driverProfile) {
      throw new ForbiddenException('No tienes un perfil de conductor asociado');
    }

    if (user.driverProfile.id !== trip.driver.id) {
      throw new ForbiddenException(
        'No tienes autorización para realizar esta acción',
      );
    }

    await prisma.trip.update({
      where: { id: trip.id },
      data: { status: StatusTrip.Completed },
    });
    const vehicle = await prisma.vehicle.findFirst({
      where: { ownerId: accountId },
      select: {
        id: true,
      },
    });
    await prisma.seat.updateMany({
      where: { vehicleId: vehicle?.id },
      data: {
        isAvailable: true,
      },
    });

    return {
      tripId: trip.id,
      passengerIds: trip.reservations.map((r) => r.passenger?.account.id),
    };
  }

  async clientTripdetails(accountId: string, data: TripDetailsDto) {
    const validUser = await prisma.user.findFirst({
      where: { account_id: accountId },
    });
    if (!validUser) {
      throw new NotFoundException('El usuario no se encuentra registrado.');
    }

    /* const validTrip = await this.prisma.trip.findFirst({
      where: { id: data.TripId },
    });
    if (!validTrip) {
      throw new NotFoundException('El viaje no existe.');
    } */

    const reservationValid = await prisma.reservation.findFirst({
      where: {
        passengerId: validUser.id,
        id: data.TripId,
      },
      select: {
        id: true,
        seatsReserved: true,
        creditUsed: true,
        status: true,
        rideStatus: true,
        rating: true,
        report: true,
        outOfRange: true,
        driverNotice: true,
        trip: {
          select: {
            id: true,
            status: true,
            driver: {
              select: {
                id: true,
                alias: true,
                avatar: true,
                vehicles: {
                  select: {
                    id: true,
                    model: true,
                    brand: true,
                    plate: true,
                  },
                },
                driverScore: {
                  select: {
                    id: true,
                    currentScore: true,
                  },
                },
                user: {
                  select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    latitude: true,
                    longitude: true,
                    avatar: true,
                    account: {
                      select: {
                        id: true,
                        phone: true,
                      },
                    },
                  },
                },
                routes: {
                  where: { isPreferred: true },
                  select: {
                    destinationAddress: true,
                    destinationStreetName: true,
                    originAddress: true,
                    originStreetName: true,
                  },
                },
              },
            },
          },
        },
        route: {
          select: {
            id: true,
            origin: true,
            originLat: true,
            originLng: true,
            destination: true,
            destinationLat: true,
            destinationLng: true,
            costPerSeat: true,
          },
        },
        passenger: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            latitude: true,
            longitude: true,
          },
        },
      },
    });

    if (!reservationValid) {
      throw new NotFoundException('No existe una reservación para este viaje.');
    }
    const creditsUsed = Number(reservationValid.creditUsed ?? 0);

    const ratingFormat = convertScoreToStars(reservationValid.rating!);
    const ratingDriverFormat = convertScoreToStars(
      reservationValid.trip?.driver.driverScore?.currentScore!,
    );
    const dataTrip = {
      trip: {
        id: reservationValid.trip?.id,
        status: reservationValid.trip?.status,
      },
      reservation: {
        id: reservationValid.id,
        seatsReserved: reservationValid.seatsReserved,
        status: reservationValid.status,
        rideStatus: reservationValid.rideStatus,
        rating: ratingFormat,
        report: reservationValid.report,
        outOfRange: reservationValid.outOfRange,

      },
      vehicle: {
        id: reservationValid?.trip?.driver.vehicles[0]?.id || '',
        brand: reservationValid?.trip?.driver.vehicles[0]?.brand || '',
        model: reservationValid?.trip?.driver.vehicles[0]?.model || '',
        plate: reservationValid?.trip?.driver.vehicles[0]?.plate || '',
      },
      driver: {
        id: reservationValid?.trip?.driver.id,
        fullName: `${reservationValid?.trip?.driver.alias}`,
        rating: ratingDriverFormat || '',
        avatar: reservationValid.trip?.driver.avatar,
        number: reservationValid?.trip?.driver.user.account.phone,
      },
      route: {
        id: reservationValid?.route?.id,
        origin: reservationValid?.route?.origin,
        destination: reservationValid?.route?.destination,
        latorigin: reservationValid?.route?.originLat,
        longorigin: reservationValid?.route?.originLng,
        latdestination: reservationValid?.route?.destinationLat,
        longdestination: reservationValid?.route?.destinationLng,
        destinationAddress:
          reservationValid.trip?.driver.routes[0].destinationAddress,
        destinationStreetName:
          reservationValid.trip?.driver.routes[0].destinationStreetName,
        originAddress: reservationValid.trip?.driver.routes[0].originAddress,
        originStreetName:
          reservationValid.trip?.driver.routes[0].originStreetName,
        driverNotice: reservationValid.driverNotice
      },
      passenger: {
        id: reservationValid?.passenger?.id,
        fullName: `${reservationValid?.passenger?.first_name} ${reservationValid?.passenger?.last_name}`,
        latitude: reservationValid?.passenger?.latitude,
        longitude: reservationValid?.passenger?.longitude,
        creditsUsed: creditsUsed,
        seats: reservationValid.seatsReserved,
      },
    };

    return dataTrip;
  }

  async driverTripdetails(accountId: string, data: TripDetailsDto) {
    const validUser = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: { select: { id: true } },
      },
    });

    if (!validUser)
      throw new NotFoundException('El usuario no se encuentra registrado.');

    const validTrip = await prisma.trip.findFirst({
      where: { id: data.TripId },
      select: { id: true, driverId: true },
    });

    if (!validTrip) throw new NotFoundException('El viaje no existe.');

    if (validTrip.driverId !== validUser.driverProfile?.id) {
      throw new ForbiddenException('El viaje no pertenece a este conductor.');
    }

    const tripDetails = await prisma.trip.findUnique({
      where: { id: validTrip.id },
      select: {
        id: true,
        status: true,
        tripNumber: true,
        driver: {
          select: {
            id: true,
            vehicles: {
              select: {
                id: true,
                brand: true,
                model: true,
                type: true,
                seatsInfo: { select: { id: true, isAvailable: true } },
              },
            },
          },
        },
        reservations: {
          where: { status: 'ACCEPTED' },
          select: {
            id: true,
            seatsReserved: true,
            creditUsed: true,
            rideStatus: true,
            status: true,
            route: {
              select: {
                id: true,
                origin: true,
                destination: true,
                costPerSeat: true,
                originLat: true,
                originLng: true,
                destinationLat: true,
                destinationLng: true,
              },
            },
            passenger: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
                avatar: true,
                latitude: true,
                longitude: true,
                account: { select: { phone: true } },
              },
            },
          },
        },
      },
    });

    if (!tripDetails) {
      throw new NotFoundException('No se encontraron detalles del viaje.');
    }

    // 🚀 Cálculos
    const totalSeats = tripDetails.driver.vehicles[0]?.seatsInfo.length || 0;
    const occupiedSeats =
      tripDetails.reservations?.reduce((acc, r) => acc + r.seatsReserved, 0) ||
      0;

    // Créditos por pasajero
    const passengers =
      tripDetails.reservations?.map((r) => {
        const passengerTotal = Number(r.creditUsed ?? 0);

        return {
          ...r, // 🚀 mantiene toda la data original de la reserva
          route: r.route ? {
            ...r.route,
            costPerSeat: r.seatsReserved ? passengerTotal / r.seatsReserved : 0,
          } : null,
          passengerTotal,
        };
      }) ?? [];

    // Total general
    const totalTripCredits = passengers.reduce(
      (acc, p) => acc + (p.passengerTotal ?? 0),
      0,
    );

    // 🚀 Devolvemos todo limpio
    return {
      id: tripDetails.id,
      status: tripDetails.status,
      tripNumber: tripDetails.tripNumber,
      driver: {
        ...tripDetails.driver,
        vehicles: tripDetails.driver.vehicles.map((v) => ({
          ...v,
          totalSeats: v.seatsInfo.length,
        })),
      },
      reservations: passengers,
      occupiedSeats,
      totalSeats,
      seats: `${occupiedSeats}/${totalSeats}`,
      totalTripCredits,
    };
  }

  /*   origin: "Av. Principal 123, Ciudad de México",
          destination: "Centro Comercial Galerías, CDMX",
          date: "15 Nov 2023 - 08:30 AM",
          passengers: [
              {
                  id: 1,
                  name: "María González",
                  avatar: "https://randomuser.me/api/portraits/women/1.jpg",
                  seat: "A1",
                  credits: 150,
              },
              {
                  id: 2,
                  name: "Carlos Rodríguez",
                  avatar: "https://randomuser.me/api/portraits/men/2.jpg",
                  seat: "A2",
                  credits: 150,
              },
              {
                  id: 3,
                  name: "Ana Martínez",
                  avatar: "https://randomuser.me/api/portraits/women/3.jpg",
                  seat: "B1",
                  credits: 150,
              }
          ] */

  async historyTripDetails(accountId: string, data: TripDetailsDto) {
    const trip = await prisma.trip.findUnique({
      where: { id: data.TripId },
      select: {
        id: true,
        createdAt: true, // fecha del viaje
        reservations: {
          select: {
            id: true,
            externalName: true,
            creditUsed: true,
            seatsReserved: true, // string o array
            passenger: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
                avatar: true,
              },
            },
            route: {
              select: {
                origin: true,
                destination: true,
                costPerSeat: true,
              },
            },
          },
        },
      },
    });

    if (!trip) {
      throw new Error('Trip not found');
    }

    const validReservation = trip.reservations.find((r) => r.route);
    const route = validReservation?.route;

    const defaultAvatar =
      'https://cdn-icons-png.flaticon.com/512/847/847969.png'; // avatar por defecto

    const passengers = trip.reservations.map((r) => {

      return {
        id: r.passenger?.id || 0,
        name: r.passenger
          ? `${r.passenger.first_name} ${r.passenger.last_name}`
          : r.externalName || 'Desconocido',
        avatar: r.passenger?.avatar || defaultAvatar,
        seat: Array.isArray(r.seatsReserved)
          ? r.seatsReserved.join(', ')
          : r.seatsReserved || '',
        credits: Number(r.creditUsed ?? 0),
      };
    });

    return {
      origin: route?.origin || '',
      destination: route?.destination || '',
      date: trip.createdAt?.toISOString() || '', // o formatear como prefieras
      passengers,
    };
  }

  async vehiclesPhotos(accountId: string, data: VehiclePhotosDto) {
    return await prisma.vehiclePhoto.findMany({
      where: {
        vehicleId: data.VehicleId,
      },
      select: {
        id: true,
        url: true,
        description: true,
        type: true,
      },
    });
  }
}
