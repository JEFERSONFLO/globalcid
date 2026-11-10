import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaReservationsRepository } from 'src/infrastructure/persistence/prisma/app/reservations/reservations.repository';
import { PresenceGateway } from 'src/presentation/websocket/presence/presence.gateway';

/** El vencimiento vive en PostgreSQL; el intervalo solo recupera vencidos. */
@Injectable()
export class ReservationExpirationService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReservationExpirationService.name);
  private timer?: ReturnType<typeof setInterval>;
  private running = false;

  constructor(
    private readonly reservations: PrismaReservationsRepository,
    private readonly gateway: PresenceGateway,
  ) {}

  onModuleInit() {
    void this.sweep();
    this.timer = setInterval(() => void this.sweep(), 2_000);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async sweep() {
    if (this.running) return;
    this.running = true;
    try {
      const expired = await this.reservations.expireUnansweredQuickReservations();
      for (const reservation of expired) {
        if (reservation.passengerAccountId) {
          this.gateway.notifyACTION(
            reservation.passengerAccountId,
            'DENIED',
            reservation.reservationId,
            reservation.tripId ?? undefined,
          );
        }
        if (reservation.driverAccountId) {
          this.gateway.notifyReservationExpiredForDriver(
            reservation.driverAccountId,
            reservation.reservationId,
          );
        }
        this.gateway.notifyUpdateSeat(true);
      }
    } catch (error) {
      this.logger.error('Fallo al procesar vencimientos de reservas', error);
    } finally {
      this.running = false;
    }
  }
}
