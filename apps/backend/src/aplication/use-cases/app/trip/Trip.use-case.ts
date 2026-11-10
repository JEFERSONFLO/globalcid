import { Injectable } from '@nestjs/common';
import { ReservationStatus, RideStatus } from 'generated/prisma/client';
import { TripDetailsDto, VehiclePhotosDto } from 'src/aplication/dtos/app/trip/tripdetails.dto';
import { runTripInterface } from 'src/aplication/interfaces/app/trips/runtrip.interface';
import { PrismaTripRepository } from 'src/infrastructure/persistence/prisma/app/trip/Trip.repository';
import { PresenceGateway } from 'src/presentation/websocket/presence/presence.gateway';
import { ChatGateway } from 'src/presentation/websocket/chat/chat-gateway';
@Injectable()
export class TripUseCase {
  constructor(
    private readonly tripRepository: PrismaTripRepository,
    private readonly presenceGateway: PresenceGateway,
    private readonly chatGateway: ChatGateway,
  ) { }

  async findAll(): Promise<any> {
    return await this.tripRepository.findAll();
  }

  async mytrips(
    accountId: string,
    status?: ReservationStatus,
    rideStatus?: RideStatus,
  ): Promise<any> {
    return await this.tripRepository.mytrips(accountId, status, rideStatus);
  }
  


  async runTrip(accountId: string, data: runTripInterface) {
    const { tripId, passengerIds } = await this.tripRepository.runTrip(
      accountId,
      data,
    );
    // 📡 Notificar a TODOS los pasajeros que el viaje empezó
    for (const passengerId of passengerIds) {
      this.presenceGateway.notifyRUNTRIP(passengerId!, 'TripStarted');
    }
    return { success: true, message: 'Viaje iniciado correctamente' };
  }

  async completed(accountId: string, data: runTripInterface) {
    const { tripId, passengerIds } = await this.tripRepository.completed(
      accountId,
      data,
    );
    await this.chatGateway.notifyTripClosed(tripId);
    // 📡 Notificar a TODOS los pasajeros que el viaje empezó
    for (const passengerId of passengerIds) {
      this.presenceGateway.notifyRUNTRIP(passengerId!, 'TripCompleted');
    }
    return {
      success: true,
      message: 'Tu viaje a sido completado.',
    };
  }

  async clientTripdetails(accountId: string, data: TripDetailsDto) {
    return this.tripRepository.clientTripdetails(accountId, data);
  }
  async driverTripdetails(accountId: string, data: TripDetailsDto) {
    return this.tripRepository.driverTripdetails(accountId, data);
  }

  async historyTripDetails(accountId: string, data: TripDetailsDto) {
    return this.tripRepository.historyTripDetails(accountId, data);
  }

  async vehiclesPhotos(accountId: string, data: VehiclePhotosDto) {
    return this.tripRepository.vehiclesPhotos(accountId, data);
  }
}
