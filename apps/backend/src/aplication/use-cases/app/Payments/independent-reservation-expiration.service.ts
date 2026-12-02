import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPaymentIndependentRepository } from 'src/infrastructure/persistence/prisma/app/payments/payment.independent.repository';

const EXPIRATION_SWEEP_INTERVAL_MS = 30_000;

/** Recupera en PostgreSQL las retenciones independientes vencidas. */
@Injectable()
export class IndependentReservationExpirationService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(IndependentReservationExpirationService.name);
  private timer?: ReturnType<typeof setInterval>;
  private running = false;

  constructor(private readonly payments: PrismaPaymentIndependentRepository) {}

  onModuleInit() {
    void this.sweep();
    this.timer = setInterval(() => void this.sweep(), EXPIRATION_SWEEP_INTERVAL_MS);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async sweep() {
    if (this.running) return;
    this.running = true;
    try {
      await this.payments.expirePendingReservations();
    } catch (error) {
      this.logger.error('No se pudieron cerrar las reservas independientes vencidas.', error);
    } finally {
      this.running = false;
    }
  }
}
