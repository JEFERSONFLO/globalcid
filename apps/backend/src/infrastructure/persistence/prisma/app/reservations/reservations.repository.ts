import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ReservationStatus,
  ReservationUsed,
  RideStatus,
  StatusTrip,
  TypeNotification,
} from 'generated/prisma/client';

import { SaveNotificationDto } from 'src/aplication/dtos/app/notification/save-notification.dto';
import { PickedUpDto } from 'src/aplication/dtos/app/reservation/pickedup.dto';
import { RatingDto } from 'src/aplication/dtos/app/reservation/rating.dto';
import { CreateReservationDto } from 'src/aplication/dtos/app/reservation/reservation.dto';
import { ReservationActionDto } from 'src/aplication/dtos/app/reservation/reservationaction.dto';
import { GoingToPickup } from 'src/aplication/interfaces/app/reservation/GoingToPickup';
import { ReservationValidator } from 'src/aplication/validators/reservation.validator';
import { ReservationsRepository } from 'src/domain/repositories/app/reservations/reservations.repository';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';

import { NotificationData } from 'src/presentation/websocket/presence/presence.gateway';
import { accountValidUser } from 'src/utils/admin-utils';
import { convertScoreToStars } from 'src/utils/driver.utils';
import { PrismaNotificationRepository } from '../notification/notification.repository';
import { DriverForReservationSelect } from '../../selects/driver.select';
import { UserForReservationSelect } from '../../selects/reservation.select';
import { PrismaValidacionesReservationRepository } from './validaciones-reservation.repository';
import { PrismaReservationActionRepository } from './reservationAction.repository';
import { prisma } from 'src/lib/prisma';
import { ReportDto } from 'src/presentation/rest/app/reservations/reservations.controller';
@Injectable()
export class PrismaReservationsRepository implements ReservationsRepository {


  constructor(
    private readonly notificationRepository: PrismaNotificationRepository,
    private readonly firebaseService: FirebaseService,
    private readonly validacionesReservationRepository: PrismaValidacionesReservationRepository,
    private readonly ReservationActionRepository: PrismaReservationActionRepository
  ) { }

  async findUserForReservation(accountId: string) {
    return prisma.account.findFirst({
      where: { id: accountId },
      select: UserForReservationSelect,
    });
  }
  async findDriverForReservation(driverId: string) {
    return prisma.driverProfile.findFirst({
      where: { id: driverId },
      select: DriverForReservationSelect,
    });
  }

  async findSeatsByVehicle(vehicleId: string) {
    const seats = await prisma.seat.findMany({
      where: { vehicleId },
      select: {
        id: true,
        seatIndex: true,
        position: true,
        isAvailable: true,
      },
    });
    console.log('Asientos obtenidos para el vehículo:', seats);
    return seats;
  }
  /* CREATE SEQUENCE trip_number_seq START 1; */
  async createAndFindAvailableTrip(driverId: string) {
    return prisma.$transaction(
      async (tx) => {
        // 1. Si ya existe un trip disponible, se retorna
        const existing = await tx.trip.findFirst({
          where: {
            driverId,
            status: StatusTrip.Available,
          },
        });

        if (existing) return existing;

        // 2. Obtener o crear el contador del conductor (lock por PK)
        const counter = await tx.tripCounter.upsert({
          where: { driverId },
          update: {
            lastNumber: { increment: 1 },
          },
          create: {
            driverId,
            lastNumber: 1,
          },
        });

        const tripNumber = String(counter.lastNumber).padStart(5, '0');

        // 3. Crear el trip directamente con el número correcto
        return tx.trip.create({
          data: {
            driverId,
            status: StatusTrip.Available,
            tripNumber,
          },
        });
      },
      {
        isolationLevel: 'Serializable',
      }
    );
  }




  async createReservation(
    tripId: string,
    passengerId: string,
    seatsReserved: number,
    idRoute: string,
    creditUsed: number,
  ) {
    return prisma.$transaction(async (prisma) => {
      // 1. Crear la reserva
      const reservation = await prisma.reservation.create({
        data: {
          tripId,
          passengerId,
          seatsReserved,
          routeId: idRoute,
          creditUsed,
        },
      });
      return reservation;
    });
  }
  async decrementCredits(passengerId: string, creditUsed: number) {
    return prisma.$transaction(async (prisma) => {
      // 2. Descontar créditos del pasajero
      await prisma.credit.update({
        where: { userId: passengerId },
        data: { credits: { decrement: creditUsed } },
      });
    });
  }
  async associateFreeTripWithTrip(freeTripId: string, tripId: string) {
    return prisma.freeTrip.update({
      where: { id: freeTripId },
      data: { tripId },
    });
  }

  async findActiveFcmTokenByAccountId(accountId: string) {
    const session = await prisma.session.findFirst({
      where: { account_id: accountId, AND: { is_active: true } },
      select: { token: true },
    });

    return session?.token || null;
  }
  async markSeatsAsReserved(seatIds: string[]) {
    return prisma.seat.updateMany({
      where: { id: { in: seatIds } },
      data: { isAvailable: false },
    });
  }

  async reservation(
    accountId: string,
    data: CreateReservationDto,
  ): Promise<any> {
    /* Valida que los usuarios tenga el stado y el score correctos para ejecutar */
    const user = await this.validacionesReservationRepository.validateUserActiveAndScore(accountId);

    const driver = await this.validacionesReservationRepository.validateDriverApprovedAndScore(data.idDriver);
    /* Se crea el viaje  una vez validado el pasajero/conductor */
    const trip = await this.createAndFindAvailableTrip(driver.driver.id);

    /* Cantidad de asientos previamente reservados */
    const seatLength = data.seats.length

    /* cantidad de viajes gratis, y devuelve la cantidad de asientos que se van a cobrar   */
    const availableFreeTrip = await this.validacionesReservationRepository.validateAndUseFreeTrips(user.user.users[0].id, seatLength, trip.id)

    /* Total de creditos a cobrar */
    const creditUsed = await this.validacionesReservationRepository.validateRouteAndDeductCredits(data.idRoute, (await availableFreeTrip).paidSeats, user.user.users[0].id)
    const routeCost = await prisma.route.findFirst({
      where: {
        id: data.idRoute,
      },
      select: {
        id: true,
        costPerSeat: true,
      },
    });
    const costPerSeat = routeCost?.costPerSeat!
    const totalCost = costPerSeat * data.seats.length;
    /* valida disponibilidad y existencia de los asientos selecionados por el usuario, y trae los ids ya validados */
    const dbSeats = await this.validacionesReservationRepository.validateSeatsByVehicle(data.idVehicle, data.seats);

    /* Marca los asientos como reservados */
    const seatsMark = await this.validacionesReservationRepository.markSeatsAsReserved(await (dbSeats));




    const reservation = await this.validacionesReservationRepository.createReservation(
      trip.id,
      user.user.users[0].id,
      data.seats.length,
      data.idRoute,
      totalCost,
    );

    const ReservationSeat = await this.validacionesReservationRepository.createReservationSeats(reservation.id, seatsMark.seatIds)


    const dataNotification: SaveNotificationDto = {
      title: 'Nueva reserva',
      body: `Se ha realizado una nueva reserva para el viaje ${trip.id}`,
      type: TypeNotification.Trips,
      senderUserId: user.user.users[0].id,
      receiverDriverId: data.idDriver,
    };
    await this.notificationRepository.saveNotification(dataNotification);


    const driverAccountId = driver.driver.user.account_id;
    ReservationValidator.validateDriverAccount(driverAccountId);

    const tokenFcmDriver = await this.findActiveFcmTokenByAccountId(
      driverAccountId!,
    );

    if (tokenFcmDriver) {
      ReservationValidator.validateFcmToken(tokenFcmDriver);

      await this.firebaseService.sendNotificationToDevice(tokenFcmDriver, {
        notification: {
          title: '🚘 Nueva reserva recibida',
          body: `El pasajero ${user.user.users[0]?.first_name} ${user.user.users[0]?.last_name} ha reservado un viaje. Confirma cuanto antes.`,
          imageUrl:
            user.user.users[0]?.avatar ||
            'https://w7.pngwing.com/pngs/81/570/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png',
        },
        data: {
          type: 'reservation',
          reservationId: reservation.id,
          tripId: trip.id,
          passengerName: user.user.users[0]?.first_name,
          passengerId: user.user.users[0]?.id,
        },
      });
      console.log(
        'Notificación enviada correctamente al conductor',
        tokenFcmDriver,
      );
    }

    /* response de la reservación */
    const route = await prisma.route.findUnique({
      where: { id: data.idRoute },
      select: {
        id: true,
        origin: true,
        destination: true,
      },
    });
    const datapassenger = user.user.users[0]?.first_name;
    const avatarpassenger = user.user.users[0]?.avatar;

    return {
      message: 'Reserva creada con éxito',
      id: reservation.id,
      passengerName: datapassenger,
      pickup: route?.origin,
      destination: route?.destination,
      time: '15 min',
      fare: '5 creditos por asiento',
      rating: driver?.driver.driverScore,
      passengerAvatar: avatarpassenger,
      driverId: driver?.driver.user.account_id,
      driverId_account: driver?.driver.id,
      trip: trip.id,
      tripStatus: trip.status,
      routerId: data.idRoute,
      createdAt: reservation.createdAt,
      succes: true,
      creditUsed,
    };
  }

  /*  */
  async reservationClientById(accountId, idClient): Promise<any> {
    const account = await prisma.account.findFirst({});
    return;
  }
  async reservationClientall(accountId): Promise<any> {
    const account = await prisma.account.findFirst({
      where: { id: accountId },
      select: {
        email: true,
        users: {
          select: {
            driverProfile: {
              select: {
                id: true,
                status: true,
              },
            },
          },
        },
      },
    });

    const trip = await prisma.trip.findFirst({
      where: { driverId: account?.users[0].driverProfile?.id },
      select: {
        id: true,
      },
    });
    const reservations = await prisma.reservation.findMany({
      where: { tripId: trip?.id },
      select: {
        id: true,
        status: true,
        trip: {
          select: {
            destinoLat: true,
            destinoLng: true,
            seatsAvailable: true,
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
            account: {
              select: {
                email: true,
                phone: true,
              },
            },
            passengerScore: {
              select: {
                currentScore: true,
              },
            },
          },
        },
      },
    });
    return reservations;
  }
  async findSeatsByTrip(tripId: string, routeId: string) {
    // 1. Validar viaje
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new BadGatewayException('El trip no existe');
    }

    const driverId = trip.driverId;

    // 2. Buscar vehículo del conductor
    const vehicle = await prisma.vehicle.findFirst({
      where: { ownerId: String(driverId) },
      select: { id: true },
    });

    if (!vehicle) {
      throw new BadGatewayException('No se encontró el vehículo del conductor');
    }

    // 3. Verificar si hay reservas ACCEPTED
    const acceptedReservationsCount = await prisma.reservation.count({
      where: {
        tripId: trip.id,
        status: 'ACCEPTED',
      },
    });

    if (acceptedReservationsCount === 0) {
      // Si no hay reservas aceptadas, podemos retornar null o lanzar excepción
      return null;
      // o: throw new BadGatewayException('No hay reservas aceptadas para este viaje');
    }

    // 4. Conteo de asientos
    const totalSeats = await prisma.seat.count({
      where: { vehicleId: vehicle.id },
    });

    const availableSeats = await prisma.seat.count({
      where: { vehicleId: vehicle.id, isAvailable: true },
    });

    const reservedSeats = totalSeats - availableSeats;
    const time = trip.createdAt;

    // 5. Contar trips activos/completados del conductor
    const activeTripsCount = await prisma.trip.count({
      where: {
        driverId,
        status: { in: ['Available', 'Completed'] },
      },
    });

    // 6. Obtener costo por asiento de la ruta
    const route = await prisma.route.findUnique({
      where: { id: routeId },
      select: { costPerSeat: true },
    });

    if (!route) {
      throw new BadGatewayException('La ruta no existe');
    }

    // 7. Calcular costo total
    const totalCost = reservedSeats * route.costPerSeat;

    // 8. Retorno resumen
    return {
      totalSeats,
      reservedSeats,
      availableSeats,
      activeTripsCount,
      totalCost,
      time,
    };
  }

  async reservationAction(accountId: string, data: ReservationActionDto) {
    // Buscar la reserva
    const reservation = await this.ReservationActionRepository.reservationId(data.reservationId)
    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    const validDriver = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });
    const dirverId = validDriver?.driverProfile?.id;
    // Validar que la reserva pertenece al conductor
    if (reservation.trip?.driverId !== dirverId) {
      throw new BadRequestException('No puedes modificar esta reserva');
    }

    // Actualizar el estado de la reserva
    const reservationStatus = await prisma.reservation.update({
      where: { id: data.reservationId },
      data: {
        status: data.action,
        used: ReservationUsed.UNUSED,
      },
    });
    const creditUsed = Number(reservation?.creditUsed) || 0;
    const seatReserved = reservation.seatsReserved
    const passengerIds = reservation?.passenger?.id || '';
    if (data.action === ReservationStatus.ACCEPTED) {

      const credits = await this.ReservationActionRepository.validateTripsAndCreditsAndSubscripciones(passengerIds, creditUsed, reservation.trip?.id!, seatReserved);
    }
    if (data.action === ReservationStatus.REJECTED) {
      const rervationSeat = await prisma.reservationSeat.findFirst({
        where: {
          reservationId: data.reservationId,
        },
      });
      const updateStatusReservation = await prisma.reservation.update({
        where: { id: data.reservationId },
        data: {
          used: ReservationUsed.REJECTED,
        },
      });
      const seatId = rervationSeat?.seatId;

      await prisma.seat.update({
        where: { id: seatId },
        data: {
          isAvailable: false,
        },
      });
    }
    /* Datos a enviar en nofiticacion */
    const accountReservationId = reservation.passenger?.account_id;
    console.log('Cuenta del pasajero en la reservación', accountReservationId);
    const TokenSession = await prisma.session.findFirst({
      where: { account_id: accountReservationId, is_active: true },
      select: {
        id: true,
        token: true,
      },
    });
    console.log('datos token sesion', TokenSession);
    const passengerToken = TokenSession?.token;
    console.log('token del pasjero fcm', passengerToken);
    const TripId = reservation.trip?.id;
    if (passengerToken) {
      const isAccepted = data.action === ReservationStatus.ACCEPTED;
      const title = isAccepted ? 'Reserva aceptada 🚖' : 'Reserva rechazada ❌';
      const body = isAccepted
        ? `Tu reservación hacia ${reservation.route?.destination} fue aceptada por el conductor.`
        : `Tu reservación hacia ${reservation.route?.destination} fue rechazada por el conductor.`;

      try {
        const response = await this.firebaseService.sendNotificationToDevice(
          passengerToken,
          {
            notification: { title, body },
            data: {
              type: isAccepted
                ? 'RESERVATION_ACCEPTED'
                : 'RESERVATION_REJECTED',
              reservationId: reservation.id.toString(),
              tripId: reservation.trip?.id?.toString() ?? '',
              link: `com.fflorescuba.appreservas://passenger/panel/ride/ActiveRide?tripId=${TripId}`,
              /* //passenger/panel/ride/ActiveRide? */
            },
          },
        );

        console.log(
          `📢 Notificación enviada al pasajero (${isAccepted ? 'ACEPTADA' : 'RECHAZADA'}):`,
          response,
        );
      } catch (error) {
        console.error('❌ Error al enviar notificación al pasajero:', error);
      }
    } else {
      console.warn(
        '⚠️ No se encontró token activo para el pasajero, no se envió notificación.',
      );
    }

    const tripId = reservation.trip?.id || 'NA';
    const routerId = reservation.routeId || 'NA';
    const statusTrip = reservation.trip?.status || 'NA';
    const originRoute = reservation.route?.origin;
    const destinationRoute = reservation.route?.destination;
    const driverId = reservation.trip?.driver.user.account_id || 'NA';
    const statusR = reservationStatus.status || 'DENIED';
    const passengerId = reservation.passenger?.account_id || 'NA';
    const tripNumber = reservation.trip?.tripNumber;
    return {
      tripId: tripId,
      routerId: routerId,
      status: statusTrip,
      pickup: originRoute,
      destination: destinationRoute,
      driverId: driverId,
      statusreservation: statusR,
      passengerId: passengerId,
      tripNumber: tripNumber,
      reservationId: reservation.id,
    };
  }

  async goingtopickup(accountId: string, data: GoingToPickup) {
    // 1. Buscar el driver por accountId
    const driver = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: {
          select: { id: true },
        },
      },
    });

    if (!driver?.driverProfile) {
      throw new ForbiddenException(
        'No cuentas con los permisos para realizar esta acción',
      );
    }

    // 2. Buscar la reservación con relación al driver asignado
    const reservation = await prisma.reservation.findFirst({
      where: { id: data.reservationId },
      select: {
        id: true,
        rideStatus: true,
        passengerId: true,
        trip: {
          select: {
            driver: { select: { id: true } },
          },
        },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reservación no encontrada');
    }
    // 3. Validar que el driver actual sea el asignado a la reservación
    if (reservation.trip?.driver.id !== driver.driverProfile.id) {
      throw new ForbiddenException(
        'No eres el conductor asignado a esta reservación',
      );
    }
    // 4. Validar estados permitidos
    const validStatuses = ['WAITING', 'ON_THE_WAY', 'PICKED_UP', 'DROPPED_OFF'];
    if (!validStatuses.includes(data.goingto)) {
      throw new BadRequestException(`El estado '${data.goingto}' no es válido`);
    }
    // 5. Validar que no se pueda actualizar si ya fue recogido o finalizado
    if (
      reservation.rideStatus === 'PICKED_UP' ||
      reservation.rideStatus === 'DROPPED_OFF'
    ) {
      throw new ForbiddenException(
        `No puedes actualizar una reservación que ya está en estado ${reservation.rideStatus}`,
      );
    }

    // 6. Actualizar estado
    const updateReservation = await prisma.reservation.update({
      where: { id: reservation.id },
      data: { rideStatus: data.goingto },
    });
    const reservationData = await prisma.reservation.findFirst({
      where: { id: updateReservation.id },
      select: {
        id: true,
        seatsReserved: true,
        passenger: {
          select: {
            id: true,
            account: {
              select: {
                id: true,
              },
            },
          },
        },
        route: {
          select: {
            origin: true,
            originLat: true,
            originLng: true,
            destination: true,
            destinationLat: true,
            destinationLng: true,
            costPerSeat: true,
          },
        },
        trip: {
          select: {
            driver: {
              select: {
                user: {
                  select: {
                    first_name: true,
                    last_name: true,
                    latitude: true,
                    longitude: true,
                    account: {
                      select: {
                        phone: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    return {
      passengerId: reservationData?.passenger?.account.id || 'NA',
      reservationstatus: updateReservation.rideStatus,
    };
  }

  async updateStatus(accountId: string, data: PickedUpDto) {
    const validUser = await prisma.user.findFirst({
      where: { account_id: accountId },
    });

    if (!validUser) {
      throw new NotFoundException('El usuario no existe');
    }

    const reservation = await prisma.reservation.update({
      where: { id: data.reservationId },
      data: {
        rideStatus: RideStatus.PICKED_UP,
      },
    });
    const accountIdreservation = await prisma.reservation.findFirst({
      where: { id: reservation.id },
      select: {
        id: true,
        passenger: {
          select: {
            account: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });
    const passengerId = accountIdreservation?.passenger?.account.id;
    // 🔒 Solo devolver lo necesario
    return {
      status: 'success',
      message: 'El pasajero ya fue notificado.',
      rideStatus: RideStatus.PICKED_UP || 'NA',
      passengerId: passengerId || 'NA',
    };
  }
  async reservationPending(accountId: string): Promise<NotificationData[]> {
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
      throw new NotFoundException('El usuario no existe');
    }

    const reservations = await prisma.reservation.findMany({
      where: {
        trip: { driverId: account.driverProfile?.id },
        status: 'PENDING',
      },
      select: {
        id: true,
        seatsReserved: true,
        createdAt: true,
        passenger: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar: true,
            passengerScore: {
              select: { currentScore: true },
            },
          },
        },
        route: {
          select: {
            id: true,
            origin: true,
            destination: true,
            costPerSeat: true,
          },
        },
      },
    });

    const mappedReservations: NotificationData[] = reservations.map((r) => ({
      id: r.id,
      passengerName: r.passenger
        ? `${r.passenger.first_name ?? ''} ${r.passenger.last_name ?? ''}`.trim()
        : 'Desconocido',
      pickup: r.route?.origin ?? 'Desconocido',
      destination: r.route?.destination ?? 'Desconocido',
      time: r.createdAt?.toISOString() ?? new Date().toISOString(),
      fare: r.route?.costPerSeat?.toString() ?? '0',
      rating: r.passenger?.passengerScore
        ? convertScoreToStars(r.passenger.passengerScore[0].currentScore)
        : undefined,
      passengerAvatar: r.passenger?.avatar ?? undefined,
      driverId: accountId,
      createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
      succes: true,
    }));

    return mappedReservations;
  }
  async CurrentsTrip(accountId: string) {
    const trip = await prisma.trip.findFirst({
      where: {
        driver: { user: { account_id: accountId } },
        status: { not: 'Completed' },
        reservations: { some: { status: 'ACCEPTED' } },
      },
      select: {
        id: true,
        status: true,
        reservations: {
          where: { status: 'ACCEPTED' },
          select: {
            seatsReserved: true,
            route: {
              select: {
                origin: true,
                destination: true,
                costPerSeat: true,
              },
            },
          },
        },
        driver: {
          select: {
            vehicles: {
              select: {
                seatsInfo: {
                  select: {
                    isAvailable: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!trip) return null;

    // Calcular asientos totales y disponibles
    const allSeats = trip.driver.vehicles.flatMap((v) => v.seatsInfo);
    const totalSeats = allSeats.length;
    const availableSeats = allSeats.filter((seat) => seat.isAvailable).length;
    const occupiedSeats = totalSeats - availableSeats;

    // Asegurar acceso seguro a reservations[0]
    const firstReservation = trip.reservations[0];
    const firstRoute = firstReservation?.route;

    const creditsTotal = occupiedSeats * (firstRoute?.costPerSeat ?? 0);

    const origin = firstRoute?.origin ?? null;
    const destination = firstRoute?.destination ?? null;

    return {
      id: trip.id,
      status: trip.status,
      origin,
      destination,
      totalSeats,
      availableSeats,
      seatsSummary: `${occupiedSeats}/${totalSeats}`,
      creditsTotal,
    };
  }

  async RatingReservation(accountId: string, data: RatingDto) {
    const user = await prisma.user.findUnique({
      where: { account_id: accountId },
    });
    if (!user) {
      throw new ForbiddenException(
        'No tienes permisos para acceder a este recurso.',
      );
    }

    const reservation = await prisma.reservation.findUnique({
      where: {
        id: data.reservationId,
        passengerId: user?.id,
        trip: { status: 'Completed' },
      },
    });

    if (!reservation) {
      throw new ForbiddenException(
        'El recurso no te pernece o aun no se ha completado el viaje.',
      );
    }

    const Update = await prisma.reservation.update({
      where: { id: reservation.id },
      data: {
        rating: data.rating,
      },
    });
    const tripId = reservation.tripId;

    // 4️⃣ Verificar cuántos pasajeros ya calificaron
    const ratedReservations = await prisma.reservation.findMany({
      where: {
        tripId,
        NOT: [{ rating: null }, { rating: 0 }],
      },
    });

    // 5️⃣ Contar total de pasajeros del viaje
    const totalPassengers = await prisma.reservation.count({
      where: { tripId },
    });

    // 6️⃣ Si todos calificaron, calcular promedio y actualizar trip
    if (ratedReservations.length === totalPassengers) {
      const sum = ratedReservations.reduce((acc, r) => acc + r.rating!, 0);
      const averageRating = sum / ratedReservations.length;

      await prisma.trip.update({
        where: { id: tripId! },
        data: { rating: averageRating },
      });
    }

    return { succes: 'La Calificación fue exitosa.' };
  }

  async reportReservation(accountId: string, data: ReportDto) {
    const user = await accountValidUser(accountId);

    const UserId = user.users[0].id;
    const reservation = await prisma.reservation.findUnique({
      where: { id: data.id, passengerId: UserId },
    });
    if (!reservation) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción.',
      );
    }

    const report = await prisma.incidentReport.create({
      data: {
        reportedById: UserId,
        description: data.message,
        reservationId: reservation.id
      },
    });
    console.log('creando el reporte...:', report)
    return { message: 'El reporte fue enviado correctamente.' };
  }
  async reportbyReservation(accountId: string, id: string) {
    const user = await accountValidUser(accountId);

    const UserId = user.users[0].id;
    const reservation = await prisma.reservation.findUnique({
      where: { id: id, passengerId: UserId },
    });
    if (!reservation) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción.',
      );
    }
  }
  async noticeDriverPoint(accounId: string, id: string) {
    const user = await accountValidUser(accounId)
    const UserId = user.users[0].id

    const reservation = await prisma.reservation.findUnique({
      where: { id: id, passengerId: UserId },
    });
    if (!reservation) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción.',
      );
    }
    if (reservation.driverNotice === true) {
      throw new BadRequestException('El Conductor ya fue notificado, por favor espere a su respuesta.')
    }
    await prisma.reservation.update({
      where: { id: reservation.id },
      data: {
        driverNotice: true
      },
    });
    return { message: 'El conductor ya fue notificado.' };
  }
}
