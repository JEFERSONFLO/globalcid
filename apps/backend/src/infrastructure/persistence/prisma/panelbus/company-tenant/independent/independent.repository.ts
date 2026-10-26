import {
  UnauthorizedException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {  TyposNotificationCompanyTenant } from 'generated/prisma/client';
import { IndependentRepository } from 'src/domain/repositories/panelbus/company-tenant/independent/independent.repository';
import { UserForReservationSelect } from '../../../selects/reservation.select';
import { ReservationValidator } from 'src/aplication/validators/reservation.validator';
import { IndependentReservationDto } from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { prisma } from 'src/lib/prisma';
import { parseReservationBusSeatIds, validateAndLockBusSeatReservation } from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';

@Injectable()
export class PrismaIndependentRepository implements IndependentRepository {
  async findAll(query: any): Promise<any> {}
  async findUserForReservation(accountId: string) {
    return prisma.account.findFirst({
      where: { id: accountId },
      select: UserForReservationSelect,
    });
  }

  async reservationcompany(accountId: string, data: IndependentReservationDto) {
    // Validaciones iniciales
    const user = await this.findUserForReservation(accountId);
    ReservationValidator.validateUserStatus(user?.status);

    const userData = user?.users?.[0];
    ReservationValidator.validateUserData(userData);

    const score = userData?.passengerScore?.[0]?.currentScore ?? null;
    ReservationValidator.validateScore(score, 'pasajero');

    const availableFreeTrip = ReservationValidator.getAvailableFreeTrip(
      userData?.freeTrips!,
    );

    const seatList = parseReservationBusSeatIds(data.seatIds);
    const reservation = await prisma.$transaction(async (tx) => {
      const busAvailability = await validateAndLockBusSeatReservation(tx, {
        busAvailabilityId: data.busAvailabilityId,
        busId: data.busId,
        routeId: data.idRoute,
        seatIds: seatList,
      });
      return tx.reservationBus.create({
        data: {
          routeId: busAvailability.routeId!,
          busId: busAvailability.busId,
          passengerId: userData?.id,
          seatsReserved: seatList.length,
          totalPrice: Number(busAvailability.price) * seatList.length,
          status: 'PENDING',
          busAvailabilityId: busAvailability.id,
          reservedSeats: { create: seatList.map((seatId) => ({ seatId })) },
        },
        include: { reservedSeats: true },
      });
    });
    await prisma.notificationCompanyTenant.create({
      data: {
        title: 'Nueva reserva de servicio independiente',
        body: `Se ha creado una nueva reserva con ID: ${reservation.id}`,
        typos: TyposNotificationCompanyTenant.Reservation,
        senderPassengerId: reservation.passengerId!,
      },
    }).catch((error: unknown) => console.error("ReservationBus: aviso no enviado", error));
    console.log({
      message: 'Reserva creada correctamente',
      busId: data.busId,
      routeId: data.idRoute,
      seatIds: seatList,
      totalPrice: Number(reservation.totalPrice),
    });

    return reservation;
  }
}
