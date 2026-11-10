import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { RideStatus } from 'generated/prisma/client';
import { Server, Socket } from 'socket.io';
import { VehicleUseCase } from 'src/aplication/use-cases/app/vehicle/vehicle.use-case';
import { VehicleQueryDto } from 'src/infrastructure/dto/vehicle-query.dto';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
export const RideStatusTrip = {
  WAITING: 'WAITING',
  ON_THE_WAY: 'ON_THE_WAY',
  PICKED_UP: 'PICKED_UP',
  DROPPED_OFF: 'DROPPED_OFF',
  TRIP_COMPLETED: 'TRIP_COMPLETED',
} as const;

export type RideStatusTrip = (typeof RideStatus)[keyof typeof RideStatus];

export interface NotificationData {
  id: string;
  passengerName: string;
  pickup: string;
  destination: string;
  time: string;
  fare: string;
  rating?: number;
  passengerAvatar?: string;
  driverId: string;
  createdAt: string;
  expiresAt?: string;
  succes: boolean;
}
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class PresenceGateway
  implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly presenceService: PresenceService,
    private readonly jwtService: JwtService,
    private readonly vehicleUseCase: VehicleUseCase,
  ) { }


  public notifyDriverReservation(
    driverId: string,
    reservationData: NotificationData,
  ) {
    const driverSockets = this.presenceService.getSocketsByUserId(driverId);

    if (driverSockets?.length) {
      driverSockets.forEach((socketId) => {
        this.server.to(socketId).emit('reservationPending', reservationData);
      });

      console.log(
        `Notificación enviada a ${driverSockets.length} socket(s) del driver ${driverId}`,
        reservationData,
      );
    } else {
      console.log(`No se encontraron sockets para el driver ${driverId}`);
    }
  }
  public notifyUpdateSeat(succes: boolean) {
    this.server.emit('seatUpdated', succes);

    console.log('Notificación de seat update enviada a todos:', succes);
  }

  @SubscribeMessage('joinTrip')
  handleJoinTrip(
    client: Socket,
    payload: { tripId: string; driverId: string },
  ) {
    client.join(`trip_${payload.tripId}`);
    console.log(`Driver ${payload.driverId} se unió al trip ${payload.tripId}`);
  }

  public notifyTripUpdate(trip: string, driverId: string, data: any) {
    const driverSockets = this.presenceService.getSocketsByUserId(driverId);
    if (driverSockets?.length) {
      driverSockets.forEach((socketId) => {
        this.server.to(socketId).emit('tripUpdate', data);

        console.log(
          `✅ Emitiendo 'tripUpdate' a socket ${socketId} con data:`,
          data,
        );
      });

      console.log(
        `📤 Actualización enviada a ${driverSockets.length} socket(s) del driver ${driverId}`,
      );
    } else {
      console.log(
        `⚠️ No se encontraron sockets activos para el driver ${driverId}`,
      );
    }
  }

  public notifyACTION(
    passengerId: string,
    statusReservation: string,
    reservationId?: string,
    actualTripId?: string,
  ) {
    const userSockets = this.presenceService.getSocketsByUserId(passengerId);

    if (userSockets?.length) {
      userSockets.forEach((socketId) => {
        const payload = {
          status: statusReservation,
          passengerId,
          reservationId,
          tripId: actualTripId ?? reservationId,
        };

        // 👀 Aquí mostramos todo lo que se envía
        console.log(
          'Enviando statusReservation:',
          payload,
          'a socket:',
          socketId,
        );

        this.server.to(socketId).emit('statusReservation', payload);
      });
    } else {
      console.log(
        `No se encontraron sockets activos para el driver ${passengerId}`,
      );
    }
  }
  public notifyReservationExpiredForDriver(driverId: string, reservationId: string) {
    const sockets = this.presenceService.getSocketsByUserId(driverId);
    for (const socketId of sockets ?? []) {
      this.server.to(socketId).emit('reservationExpired', { reservationId });
    }
  }

  public notifyRUNTRIP(userId: string, event: string) {
    const userSockets = this.presenceService.getSocketsByUserId(userId);

    if (!userSockets || userSockets.length === 0) {
      console.log(`⚠️ No hay sockets conectados para el pasajero ${userId}`);
      return;
    }

    console.log(
      `🎯 Notificando a pasajero ${userId} en ${userSockets.length} socket(s):`,
      userSockets,
    );

    for (const socketId of userSockets) {
      this.server
        .to(socketId)
        .emit(event, { message: 'El viaje ha iniciado 🚗💨' });
      console.log(
        `✅ Evento "${event}" enviado al socket ${socketId} del pasajero ${userId}`,
      );
    }

    console.log(
      `🚀 Notificación enviada a TODOS los sockets del pasajero ${userId}`,
    );
  }

  public NotifyDetailsTrips(
    passengerId: string,
    reservationstatus: RideStatusTrip,
  ) {
    const userSockets = this.presenceService.getSocketsByUserId(passengerId);

    if (userSockets?.length) {
      userSockets.forEach((socketId) => {
        const payload = {
          status: reservationstatus,
          passengerId,
        };

        // 👀 Log para depurar
        console.log(
          '📤 Enviando statusReservation:',
          payload,
          '➡️ a socket:',
          socketId,
        );

        this.server.to(socketId).emit('statusReservation', payload);
      });
    } else {
      console.log(
        `⚠️ No se encontraron sockets activos para el passenger ${passengerId}`,
      );
    }
  }

  async broadcastAvailableVehicles(limit = 30, offset = 0) {
    const vehicles = await this.vehicleUseCase.availableVehicles();

    const decorated = vehicles.map((trip) => {
      const driverId = trip.driver?.user?.account_id;
      const isOnline = driverId
        ? this.presenceService.isUserOnline(driverId)
        : false;
      const disconnectedAt = driverId
        ? this.presenceService.getLastDisconnectTime(driverId)
        : null;

      return {
        ...trip,
        isOnline,
        disconnectedAt,
      };
    });

    decorated.sort((a, b) => {
      if (a.isOnline === b.isOnline) return 0;
      return a.isOnline ? -1 : 1;
    });

    const paginated = decorated.slice(offset, offset + limit);
    this.server.emit('vehiclesAvailable', paginated);
  }

  @SubscribeMessage('getAvailableVehicles')
  async handleGetAvailableVehicles() {
    await this.broadcastAvailableVehicles();
  }

  async findAllWithPresence(query: VehicleQueryDto) {
    const vehicles = await this.vehicleUseCase.findAll(query);

    const decorated = vehicles.map((vehicle) => {
      const driverId = vehicle.owner?.id;
      const isOnline = driverId
        ? this.presenceService.isUserOnline(driverId)
        : false;
      const disconnectedAt = driverId
        ? this.presenceService.getLastDisconnectTime(driverId)
        : null;

      return {
        ...vehicle,
        isOnline,
        disconnectedAt,
      };
    });

    // Ordenar primero los online
    decorated.sort((a, b) => {
      if (a.isOnline === b.isOnline) return 0;
      return a.isOnline ? -1 : 1;
    });

    // Paginación
    const { limit = 30, offset = 0 } = query;
    const paginated = decorated.slice(offset, offset + limit);

    // Emitir al socket la lista ya decorada y paginada
    this.server.emit('vehiclesAvailableRoute', paginated);

    return paginated; // opcional, si quieres devolverlo también
  }

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth.token ||
        client.handshake.headers['authorization']?.split(' ')[1];

      if (!token) {
        client.disconnect();
        return;
      }

      const account = this.jwtService.verify(token);
      const userId = account.id;

      this.presenceService.addConnection(client.id, userId);
      client.emit('assignedId', { id: userId });

      this.server.emit('userConnected', { userId });

      // 🔔 Notificar suscriptores
      this.presenceService.notifySubscribers(userId, 'online');

      await this.broadcastAvailableVehicles();
    } catch (err: any) {
      console.error('❌ Token inválido:', err.message);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = this.presenceService.getUserIdBySocketId(client.id);
    this.presenceService.removeConnection(client.id);

    if (userId) {
      this.server.emit('userDisconnected', {
        userId,
        disconnectedAt: this.presenceService.getLastDisconnectTime(userId),
      });

      await this.broadcastAvailableVehicles();
    }
  }
  @SubscribeMessage('requestVehicleSeats')
  async handleRequestVehicleSeats(
    client: Socket,
    payload: { vehicleId: string },
  ) {
    // Llama al broadcast global
    await this.broadcastVehicleSeats(payload.vehicleId);
  }

  // Emite los asientos del vehículo a todos los clientes conectados
  async broadcastVehicleSeats(vehicleId: string) {
    try {
      // Obtiene los asientos usando tu método del useCase
      const seats = await this.vehicleUseCase.getVehicleDetailsSeats(vehicleId);

      // Emite a todos los clientes conectados
      this.server.emit('vehicleSeatsUpdate', {
        vehicleId,
        seats,
      });

      console.log(`Broadcast enviado a todos para el vehículo ${vehicleId}`);
    } catch (error) {
      console.error('Error al enviar broadcast de asientos:', error);
    }
  }

  @SubscribeMessage('isUserOnline')
  handleIsUserOnline(client: Socket, payload: { userId: string }) {
    const { userId } = payload;

    const isOnline = this.presenceService.isUserOnline(userId);
    const disconnectedAt = this.presenceService.getLastDisconnectTime(userId);

    client.emit('userStatus', {
      userId,
      status: isOnline ? 'online' : 'offline',
      timeAt: isOnline ? 'ahora' : disconnectedAt,
    });

    // 🔔 Se suscribe para futuras actualizaciones
    this.presenceService.subscribeToUser(userId, client);
  }
}
