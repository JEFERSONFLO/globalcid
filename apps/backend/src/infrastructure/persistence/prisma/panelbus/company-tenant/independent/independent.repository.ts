import { BadRequestException, Injectable } from '@nestjs/common';
import { TyposNotificationCompanyTenant } from 'generated/prisma/client';
import { IndependentRepository } from 'src/domain/repositories/panelbus/company-tenant/independent/independent.repository';
import { UserForReservationSelect } from '../../../selects/reservation.select';
import { ReservationValidator } from 'src/aplication/validators/reservation.validator';
import { IndependentReservationDto } from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { prisma } from 'src/lib/prisma';
import {
  parseReservationBusSeatIds,
  validateAndLockBusSeatReservation,
} from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';

@Injectable()
export class PrismaIndependentRepository implements IndependentRepository {
  findAll(query: any): Promise<any> {
    void query;
    return Promise.resolve(undefined);
  }
  async findUserForReservation(accountId: string) {
    return prisma.account.findFirst({
      where: { id: accountId },
      select: UserForReservationSelect,
    });
  }

  async reservationcompany(
    accountId: string,
    data: IndependentReservationDto,
    idempotencyKey?: string,
  ) {
    // Validaciones iniciales
    const user = await this.findUserForReservation(accountId);
    ReservationValidator.validateUserStatus(user?.status);

    const userData = user?.users?.[0];
    ReservationValidator.validateUserData(userData);

    const score = userData?.passengerScore?.[0]?.currentScore ?? null;
    ReservationValidator.validateScore(score, 'pasajero');

    const seatList = parseReservationBusSeatIds(data.seatIds);
    const requestId = idempotencyKey?.trim() || undefined;
    if (requestId && requestId.length > 128) {
      throw new BadRequestException('Idempotency-Key no puede superar 128 caracteres.');
    }
    const transactionResult = await prisma.$transaction(async tx => {
      // Serializa las solicitudes de una salida antes de comprobar la clave.
      // Una repetición devuelve exactamente la reserva original.
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."BusAvailability"
        WHERE id = ${data.busAvailabilityId}
        FOR UPDATE
      `;
      if (!locked.length) {
        throw new BadRequestException('Salida programada no encontrada.');
      }

      if (requestId) {
        const existing = await tx.reservationBus.findUnique({
          where: {
            passengerId_requestId: {
              passengerId: userData!.id,
              requestId,
            },
          },
          include: { reservedSeats: true },
        });
        if (existing) {
          const existingSeatIds = existing.reservedSeats.map(seat => seat.seatId).sort();
          const requestedSeatIds = [...seatList].sort();
          const sameRequest =
            existing.busId === data.busId &&
            existing.routeId === data.idRoute &&
            existing.busAvailabilityId === data.busAvailabilityId &&
            JSON.stringify(existingSeatIds) === JSON.stringify(requestedSeatIds);
          if (!sameRequest) {
            throw new BadRequestException('Idempotency-Key ya fue utilizada con otra reserva.');
          }
          return { reservation: existing, created: false };
        }
      }

      const busAvailability = await validateAndLockBusSeatReservation(tx, {
        busAvailabilityId: data.busAvailabilityId,
        busId: data.busId,
        routeId: data.idRoute,
        seatIds: seatList,
      });
      const created = await tx.reservationBus.create({
        data: {
          routeId: busAvailability.routeId!,
          busId: busAvailability.busId,
          passengerId: userData?.id,
          seatsReserved: seatList.length,
          totalPrice: Number(busAvailability.price) * seatList.length,
          status: 'PENDING',
          requestId,
          busAvailabilityId: busAvailability.id,
          reservedSeats: { create: seatList.map(seatId => ({ seatId })) },
        },
        include: { reservedSeats: true },
      });
      return { reservation: created, created: true };
    });
    const { reservation, created } = transactionResult;
    if (created)
      await prisma.notificationCompanyTenant
        .create({
          data: {
            title: 'Nueva reserva de servicio independiente',
            body: `Se ha creado una nueva reserva con ID: ${reservation.id}`,
            typos: TyposNotificationCompanyTenant.Reservation,
            senderPassengerId: reservation.passengerId!,
          },
        })
        .catch((error: unknown) => console.error('ReservationBus: aviso no enviado', error));

    return reservation;
  }
}
