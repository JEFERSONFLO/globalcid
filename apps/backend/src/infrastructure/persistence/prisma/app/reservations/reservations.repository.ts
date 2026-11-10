import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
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

    const requestedSeatIds = data.seats
      .map((seat) => seat.idSeat?.trim())
      .filter(Boolean) as string[];
    const uniqueSeatIds = [...new Set(requestedSeatIds)];

    if (requestedSeatIds.length !== data.seats.length) {
      throw new BadRequestException('Todos los asientos deben tener un ID válido');
    }

    if (uniqueSeatIds.length !== requestedSeatIds.length) {
      throw new BadRequestException('No se puede reservar el mismo asiento más de una vez');
    }

    const { reservation, totalCost } = await prisma.$transaction(
      async (tx) => {
        const activeTrip = await tx.trip.findUnique({
          where: { id: trip.id },
          select: { driverId: true, status: true, agreedPrice: true },
        });
        if (
          !activeTrip || activeTrip.driverId !== driver.driver.id ||
          activeTrip.status !== StatusTrip.Available
        ) {
          throw new ConflictException('El viaje ya no está disponible');
        }
        const farePerSeat = Number(activeTrip.agreedPrice);
        if (!activeTrip.agreedPrice || !Number.isFinite(farePerSeat) || farePerSeat <= 0) {
          throw new BadRequestException('El conductor aún no ha configurado la tarifa por asiento');
        }
        const driverRoute = await tx.driverRoute.findUnique({
          where: {
            driverId_routeId: { driverId: driver.driver.id, routeId: data.idRoute },
          },
          select: { route: { select: { active: true } } },
        });
        if (!driverRoute?.route?.active) {
          throw new BadRequestException('La ruta no está disponible para este conductor');
        }
        // El importe queda congelado en esta reserva aunque cambie una futura tarifa.
        if (
          typeof data.quotedFarePerSeat !== 'number' ||
          !Number.isFinite(data.quotedFarePerSeat) ||
          Math.round(data.quotedFarePerSeat * 100) !== Math.round(farePerSeat * 100)
        ) {
          throw new ConflictException('La tarifa cambió. Actualiza los datos antes de reservar');
        }
        const totalCost = (Math.round(farePerSeat * 100) * uniqueSeatIds.length) / 100;
        const existingSeats = await tx.seat.findMany({
          where: {
            id: { in: uniqueSeatIds },
            vehicleId: data.idVehicle,
          },
          select: { id: true },
        });

        if (existingSeats.length !== uniqueSeatIds.length) {
          const existingIds = new Set(existingSeats.map((seat) => seat.id));
          const missingIds = uniqueSeatIds.filter((id) => !existingIds.has(id));
          throw new NotFoundException(
            `Los asientos no existen en el vehículo indicado: ${missingIds.join(', ')}`,
          );
        }

        // El UPDATE condicional bloquea las filas seleccionadas. Dos solicitudes
        // concurrentes no pueden cambiar los mismos asientos de true a false.
        const blockedSeats = await tx.seat.updateMany({
          where: {
            id: { in: uniqueSeatIds },
            vehicleId: data.idVehicle,
            isAvailable: true,
            reservedIn: {
              none: {
                reservation: {
                  status: {
                    in: [ReservationStatus.PENDING, ReservationStatus.ACCEPTED],
                  },
                  trip: {
                    status: { in: [StatusTrip.Available, StatusTrip.InProgress] },
                  },
                },
              },
            },
          },
          data: { isAvailable: false },
        });

        if (blockedSeats.count !== uniqueSeatIds.length) {
          throw new ConflictException(
            'Uno o más asientos ya no están disponibles',
          );
        }

        const createdReservation = await tx.reservation.create({
          data: {
            tripId: trip.id,
            passengerId: user.user.users[0].id,
            seatsReserved: uniqueSeatIds.length,
            routeId: data.idRoute,
            creditUsed: totalCost,
          },
        });

        const associatedSeats = await tx.reservationSeat.createMany({
          data: uniqueSeatIds.map((seatId) => ({
            reservationId: createdReservation.id,
            seatId,
          })),
        });

        if (associatedSeats.count !== uniqueSeatIds.length) {
          throw new ConflictException(
            'No fue posible asociar todos los asientos a la reserva',
          );
        }

        return { reservation: createdReservation, totalCost };
      },
      { isolationLevel: 'Serializable' },
    );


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
      fare: totalCost.toString(),
      rating: driver?.driver.driverScore,
      passengerAvatar: avatarpassenger,
      driverId: driver?.driver.user.account_id,
      driverId_account: driver?.driver.id,
      trip: trip.id,
      tripStatus: trip.status,
      routerId: data.idRoute,
      createdAt: reservation.createdAt,
      expiresAt: new Date(reservation.createdAt.getTime() + 30_000).toISOString(),
      succes: true,
      // Se conserva por compatibilidad mientras el importe siga almacenado en
      // el campo legado Reservation.creditUsed. No representa un pago confirmado.
      creditUsed: totalCost,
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

    // 6. El total es la suma de las tarifas que quedaron fijadas en cada reserva.
    // No recalcular con Route.costPerSeat ni con cambios posteriores del conductor.
    const acceptedReservations = await prisma.reservation.findMany({
      where: { tripId: trip.id, status: ReservationStatus.ACCEPTED, routeId },
      select: { creditUsed: true },
    });
    const totalCost = acceptedReservations.reduce(
      (sum, reservation) => sum + Number(reservation.creditUsed ?? 0), 0,
    );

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
    // La consulta inicial conserva los datos necesarios para las notificaciones.
    const reservation = await this.ReservationActionRepository.reservationId(
      data.reservationId,
    );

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

    const driverId = validDriver?.driverProfile?.id;

    if (!driverId || reservation.trip?.driverId !== driverId) {
      throw new BadRequestException('No puedes modificar esta reserva');
    }

    // El estado y los cambios de rechazo se confirman juntos. Si cualquier
    // operación falla, PostgreSQL revierte todo.
    const transactionResult = await prisma.$transaction(
      async (tx) => {
        const currentReservation = await tx.reservation.findUnique({
          where: { id: data.reservationId },
          select: {
            id: true,
            status: true,
            createdAt: true,
            passengerId: true,
            trip: {
              select: {
                id: true,
                driverId: true,
              },
            },
          },
        });

        if (!currentReservation) {
          throw new NotFoundException('Reserva no encontrada');
        }

        if (currentReservation.trip?.driverId !== driverId) {
          throw new BadRequestException('No puedes modificar esta reserva');
        }

        // Repetir la misma acción es idempotente.
        if (currentReservation.status === data.action) {
          return {
            reservationStatus: currentReservation,
            changed: false,
          };
        }

        if (currentReservation.status !== ReservationStatus.PENDING) {
          throw new ConflictException(
            `No se puede cambiar una reserva en estado ${currentReservation.status}`,
          );
        }

        if (Date.now() >= currentReservation.createdAt.getTime() + 30_000) {
          throw new ConflictException('El plazo de 30 segundos para responder expiró');
        }

        if (data.action === ReservationStatus.ACCEPTED) {
          if (!currentReservation.passengerId || !currentReservation.trip?.id) {
            throw new BadRequestException(
              'La reserva no tiene pasajero o viaje asociado',
            );
          }

          const reservationStatus = await tx.reservation.update({
            where: { id: currentReservation.id },
            data: {
              status: ReservationStatus.ACCEPTED,
              used: ReservationUsed.UNUSED,
            },
          });

          return { reservationStatus, changed: true };
        }

        const reservationSeats = await tx.reservationSeat.findMany({
          where: {
            reservationId: data.reservationId,
          },
          select: { seatId: true },
        });

        const reservationStatus = await tx.reservation.update({
          where: { id: currentReservation.id },
          data: {
            status: ReservationStatus.REJECTED,
            used: ReservationUsed.REJECTED,
          },
        });

        const rejectedSeatIds = reservationSeats.map((seat) => seat.seatId);

        if (rejectedSeatIds.length > 0) {
          const seatsUsedByOtherReservations = await tx.reservationSeat.findMany({
            where: {
              seatId: { in: rejectedSeatIds },
              reservationId: { not: currentReservation.id },
              reservation: {
                status: {
                  in: [ReservationStatus.PENDING, ReservationStatus.ACCEPTED],
                },
                trip: {
                  status: { in: [StatusTrip.Available, StatusTrip.InProgress] },
                },
              },
            },
            select: { seatId: true },
          });

          const occupiedSeatIds = new Set(
            seatsUsedByOtherReservations.map((seat) => seat.seatId),
          );
          const releasableSeatIds = rejectedSeatIds.filter(
            (seatId) => !occupiedSeatIds.has(seatId),
          );

          if (releasableSeatIds.length > 0) {
            await tx.seat.updateMany({
              where: { id: { in: releasableSeatIds } },
              data: { isAvailable: true },
            });
          }
        }

        return { reservationStatus, changed: true };
      },
      {
        isolationLevel: 'Serializable',
      },
    );

    const { reservationStatus, changed } = transactionResult;

    // No repetimos notificaciones externas si la misma acción ya estaba aplicada.
    if (changed) {
      const accountReservationId = reservation.passenger?.account_id;
      const TokenSession = await prisma.session.findFirst({
        where: { account_id: accountReservationId, is_active: true },
        select: {
          id: true,
          token: true,
        },
      });

      const passengerToken = TokenSession?.token;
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
    }

    const tripId = reservation.trip?.id || 'NA';
    const routerId = reservation.routeId || 'NA';
    const statusTrip = reservation.trip?.status || 'NA';
    const originRoute = reservation.route?.origin;
    const destinationRoute = reservation.route?.destination;
    const driverAccountId = reservation.trip?.driver.user.account_id || 'NA';
    const passengerId = reservation.passenger?.account_id || 'NA';
    const tripNumber = reservation.trip?.tripNumber;

    return {
      tripId,
      routerId,
      status: statusTrip,
      pickup: originRoute,
      destination: destinationRoute,
      driverId: driverAccountId,
      statusreservation: reservationStatus.status || 'DENIED',
      passengerId,
      tripNumber,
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
      select: {
        driverProfile: { select: { id: true } },
      },
    });

    if (!validUser) {
      throw new NotFoundException('El usuario no existe');
    }

    if (!validUser.driverProfile) {
      throw new ForbiddenException(
        'No cuentas con un perfil de conductor para realizar esta acción',
      );
    }

    const reservation = await prisma.reservation.findUnique({
      where: { id: data.reservationId },
      select: {
        id: true,
        status: true,
        rideStatus: true,
        passenger: {
          select: {
            account: { select: { id: true } },
          },
        },
        trip: {
          select: { driverId: true },
        },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reservación no encontrada');
    }

    if (reservation.trip?.driverId !== validUser.driverProfile.id) {
      throw new ForbiddenException(
        'No eres el conductor asignado a esta reservación',
      );
    }

    if (reservation.status !== ReservationStatus.ACCEPTED) {
      throw new ConflictException(
        'Solo una reserva aceptada puede marcarse como recogida',
      );
    }

    if (reservation.rideStatus !== RideStatus.PICKED_UP) {
      if (reservation.rideStatus !== RideStatus.ON_THE_WAY) {
        throw new ConflictException(
          `No se puede pasar de ${reservation.rideStatus} a ${RideStatus.PICKED_UP}`,
        );
      }

      const updated = await prisma.reservation.updateMany({
        where: {
          id: reservation.id,
          status: ReservationStatus.ACCEPTED,
          rideStatus: RideStatus.ON_THE_WAY,
          trip: { driverId: validUser.driverProfile.id },
        },
        data: { rideStatus: RideStatus.PICKED_UP },
      });

      if (updated.count !== 1) {
        throw new ConflictException(
          'La reserva cambió de estado antes de completar la operación',
        );
      }
    }

    const passengerId = reservation.passenger?.account.id;
    // 🔒 Solo devolver lo necesario
    return {
      status: 'success',
      message: 'El pasajero ya fue notificado.',
      rideStatus: RideStatus.PICKED_UP,
      passengerId: passengerId || 'NA',
    };
  }
  // Recupera reservas vencidas incluso después de reiniciar el backend.
  // Solo afecta reservas rápidas de asientos, no viajes programados ni buses.
  async expireUnansweredQuickReservations() {
    const cutoff = new Date(Date.now() - 30_000);
    const pending = await prisma.reservation.findMany({
      where: {
        status: ReservationStatus.PENDING,
        scheduled: false,
        createdAt: { lte: cutoff },
        reservedSeats: { some: {} },
        trip: { status: { in: [StatusTrip.Available, StatusTrip.InProgress] } },
      },
      select: { id: true },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    const results: Array<{
      reservationId: string;
      tripId: string | null;
      passengerAccountId: string | null;
      driverAccountId: string | null;
    }> = [];

    for (const { id } of pending) {
      try {
        const expired = await prisma.$transaction(async (tx) => {
          const reservation = await tx.reservation.findUnique({
            where: { id },
            select: {
              tripId: true,
              passenger: { select: { account_id: true } },
              trip: { select: { driver: { select: { user: { select: { account_id: true } } } } } },
            },
          });
          if (!reservation) return null;

          // Compare-and-set: una aceptación simultánea y la expiración
          // no pueden ganar las dos. La transacción protege también los asientos.
          const updated = await tx.reservation.updateMany({
            where: {
              id,
              status: ReservationStatus.PENDING,
              createdAt: { lte: cutoff },
            },
            data: {
              status: ReservationStatus.DENIED,
              used: ReservationUsed.CANCELED,
            },
          });
          if (updated.count === 0) return null;

          const seats = await tx.reservationSeat.findMany({
            where: { reservationId: id },
            select: { seatId: true },
          });
          const seatIds = seats.map((seat) => seat.seatId);
          if (seatIds.length) {
            const others = await tx.reservationSeat.findMany({
              where: {
                seatId: { in: seatIds },
                reservationId: { not: id },
                reservation: {
                  status: { in: [ReservationStatus.PENDING, ReservationStatus.ACCEPTED] },
                  trip: { status: { in: [StatusTrip.Available, StatusTrip.InProgress] } },
                },
              },
              select: { seatId: true },
            });
            const occupied = new Set(others.map((seat) => seat.seatId));
            const releasable = seatIds.filter((seatId) => !occupied.has(seatId));
            if (releasable.length) {
              await tx.seat.updateMany({
                where: { id: { in: releasable } },
                data: { isAvailable: true },
              });
            }
          }
          return {
            reservationId: id,
            tripId: reservation.tripId,
            passengerAccountId: reservation.passenger?.account_id ?? null,
            driverAccountId: reservation.trip?.driver.user.account_id ?? null,
          };
        }, { isolationLevel: 'Serializable' });
        if (expired) results.push(expired);
      } catch (error) {
        // Una transacción concurrente puede exigir reintento; el siguiente
        // ciclo recogerá la reserva si todavía sigue pendiente.
        console.warn(`No se pudo expirar la reserva ${id}; se reintentará`, error);
      }
    }
    return results;
  }

  async getPassengerReservationStatus(accountId: string, reservationId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { id: reservationId, passenger: { account_id: accountId } },
      select: { id: true, status: true, tripId: true, createdAt: true },
    });
    if (!reservation) throw new NotFoundException('Reserva no encontrada');
    return {
      reservationId: reservation.id,
      tripId: reservation.tripId,
      status: reservation.status,
      expiresAt: new Date(reservation.createdAt.getTime() + 30_000).toISOString(),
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
        scheduled: false,
        createdAt: { gt: new Date(Date.now() - 30_000) },
        reservedSeats: { some: {} },
      },
      select: {
        id: true,
        seatsReserved: true,
        creditUsed: true,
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
      fare: Number(r.creditUsed ?? 0).toFixed(2),
      rating: r.passenger?.passengerScore
        ? convertScoreToStars(r.passenger.passengerScore[0].currentScore)
        : undefined,
      passengerAvatar: r.passenger?.avatar ?? undefined,
      driverId: accountId,
      createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
      expiresAt: new Date(r.createdAt.getTime() + 30_000).toISOString(),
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
            creditUsed: true,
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

    const creditsTotal = trip.reservations.reduce(
      (sum, reservation) => sum + Number(reservation.creditUsed ?? 0), 0,
    );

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
