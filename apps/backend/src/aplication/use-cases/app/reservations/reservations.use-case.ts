import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { ReservationStatus } from 'generated/prisma/client';
import { PickedUpDto } from 'src/aplication/dtos/app/reservation/pickedup.dto';
import { CreateReservationDto } from 'src/aplication/dtos/app/reservation/reservation.dto';
import { ReservationActionDto } from 'src/aplication/dtos/app/reservation/reservationaction.dto';
import { GoingToPickup } from 'src/aplication/interfaces/app/reservation/GoingToPickup';
import { PrismaReservationsRepository } from 'src/infrastructure/persistence/prisma/app/reservations/reservations.repository';
import {
  NotificationData,
  PresenceGateway,
} from 'src/presentation/websocket/presence/presence.gateway';

import { ChatUseCase } from '../Chat/Chat.use-case';
import { RatingDto } from 'src/aplication/dtos/app/reservation/rating.dto';

import { PaymentUseCase } from '../Payments/Payment.use-case';
import { ReportDto } from 'src/presentation/rest/app/reservations/reservations.controller';
@Injectable()
export class ReservationsUseCase {
  private readonly logger = new Logger(ReservationsUseCase.name);
  constructor(
    private readonly ReservationsRepository: PrismaReservationsRepository,
    //private readonly paymentsUseCase: PaymentUseCase,
    private readonly presenceGateway: PresenceGateway,
    private readonly chatUsecase: ChatUseCase,
  ) { }

  async reservation(accountId: string, data: CreateReservationDto) {
    const result = await this.ReservationsRepository.reservation(
      accountId,
      data,
    );

    console.log('datos a pasar para las notificaciones', result.trip);

    const notificationData: NotificationData = {
      id: result.id,
      passengerName: result.passengerName,
      pickup: result?.pickup,
      destination: result.destination,
      time: result.time,
      fare: result.fare,
      rating: result.rating,
      passengerAvatar: result.passengerAvatar,
      driverId: result.driverId,
      createdAt: result.createdAt,
      expiresAt: result.expiresAt,
      succes: result.succes,
    };

    this.presenceGateway.notifyDriverReservation(
      result.driverId,
      notificationData,
    );
    this.presenceGateway.notifyUpdateSeat(notificationData.succes);
    return result;
  }

  async reservationAction(accountId: string, data: ReservationActionDto) {
    const acctionResult = await this.ReservationsRepository.reservationAction(
      accountId,
      data,
    );
    const dataResutl = {
      tripId: acctionResult.tripId,
      routerId: acctionResult.routerId,
      status: acctionResult.status,
      pickup: acctionResult.pickup,
      destination: acctionResult.destination,
      driverId: acctionResult.driverId,
      statusreservation: acctionResult.statusreservation,
      passengerId: acctionResult.passengerId,
      tripNumber: acctionResult.tripNumber,
      reservationId: acctionResult.reservationId
    };
    console.log('id del conductor test', dataResutl.driverId);
    const trip = await this.ReservationsRepository.findSeatsByTrip(
      dataResutl.tripId,
      dataResutl.routerId,
    );
    if (data.action === ReservationStatus.ACCEPTED) {
      // La reserva ya fue aceptada: un fallo del chat no debe anular esa operación.
      try {
        await this.chatUsecase.createChat(data.reservationId);
      } catch (error) {
        this.logger.error('No se pudo crear el chat de la reserva aceptada', error);
      }
      this.presenceGateway.notifyTripUpdate(
        dataResutl.tripId,
        dataResutl.driverId,
        {
          trip: dataResutl.tripId,
          status: dataResutl.status,
          seats: trip?.totalSeats,
          seatsAvailable: trip?.availableSeats,
          reservedSeats: trip?.reservedSeats,
          time: trip?.time,
          pickup: dataResutl?.pickup,
          destination: dataResutl.destination,
          activeTripsCount: trip?.activeTripsCount,
          totalCost: trip?.totalCost,
          routerId: dataResutl.routerId,
          tripNumber: dataResutl.tripNumber,
        },
      );
      this.presenceGateway.notifyACTION(
        dataResutl.passengerId,
        dataResutl.statusreservation,
        dataResutl.reservationId,
        dataResutl.tripId,
      );
    } else {
      this.presenceGateway.notifyACTION(
        dataResutl.passengerId,
        dataResutl.statusreservation,
        dataResutl.reservationId,
        dataResutl.tripId,
      );
    }

    return acctionResult;
  }

  async reservationClientById(accountId, idClient) {
    return this.ReservationsRepository.reservationClientById(
      accountId,
      idClient,
    );
  }

  async reservationClientall(accountId) {
    return this.ReservationsRepository.reservationClientall(accountId);
  }
  async goingtopickup(accountId: string, data: GoingToPickup) {
    const going = await this.ReservationsRepository.goingtopickup(
      accountId,
      data,
    );

    console.log(going.passengerId, going.reservationstatus);
    const datasendTrip = this.presenceGateway.NotifyDetailsTrips(
      going.passengerId,
      going.reservationstatus,
    );
    console.log('datos enviados al pasajero', datasendTrip);
    return going;
  }

  async pickedUp(accountId: string, data: PickedUpDto) {
    const update = await this.ReservationsRepository.updateStatus(
      accountId,
      data,
    );

    const datasendTrip = this.presenceGateway.NotifyDetailsTrips(
      update.passengerId,
      update.rideStatus,
    );

    return update;
  }

  async getPassengerReservationStatus(accountId: string, reservationId: string) {
    return this.ReservationsRepository.getPassengerReservationStatus(accountId, reservationId);
  }

  async reservationPending(accountId: string) {
    return this.ReservationsRepository.reservationPending(accountId);
  }

  async CurrentsTrip(accountId: string) {
    return this.ReservationsRepository.CurrentsTrip(accountId);
  }

  async RatingReservation(accountId: string, data: RatingDto) {
    return this.ReservationsRepository.RatingReservation(accountId, data);
  }

  async reportReservation(accountId: string, data: ReportDto) {
    return this.ReservationsRepository.reportReservation(accountId, data)
  }

  async reportbyReservation(accountId: string, id: string) {
    return this.ReservationsRepository.reportbyReservation(accountId, id)
  }
  async noticeDriverPoint(accountId: string, id: string) {
    return this.ReservationsRepository.noticeDriverPoint(accountId, id)
  }
}
