import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from 'generated/prisma/client';
import { prisma } from 'src/lib/prisma';
import {
  RESERVATION_BUS_HOLD_MS,
  pendingBusHoldCutoff,
} from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';

export const INDEPENDENT_PAYMENT_METHOD = 'MERCADO_PAGO_INDEPENDENT';
export const INDEPENDENT_PAYMENT_CURRENCY = 'PEN';
const ACTIVE_PAYMENT_STATUSES = ['creating', 'pending', 'in_process', 'in_mediation', 'authorized'];
const KNOWN_PROVIDER_STATUSES = new Set([
  ...ACTIVE_PAYMENT_STATUSES.slice(1),
  'approved',
  'rejected',
  'cancelled',
  'refunded',
  'charged_back',
]);
const WEBHOOK_PROCESSING_TIMEOUT_MS = 2 * 60 * 1000;

export interface VerifiedIndependentPayment {
  providerPaymentId: string;
  internalPaymentId: string;
  status: string;
  statusDetail?: string | null;
  amount: number;
  currency: string;
  collectorId?: string | null;
  expectedCollectorId?: string | null;
  liveMode?: boolean;
  expectedLiveMode: boolean;
  providerUpdatedAt?: Date | null;
}

@Injectable()
export class PrismaPaymentIndependentRepository {
  async preparePayment(accountId: string, reservationId: string) {
    const ownedReservation = await prisma.reservationBus.findFirst({
      where: {
        id: reservationId,
        passenger: { account_id: accountId },
        bus: { company: { type: 'INDEPENDIENTE' } },
      },
      select: { id: true, busAvailabilityId: true },
    });
    if (!ownedReservation) {
      throw new NotFoundException('Reserva independiente no encontrada.');
    }

    return prisma.$transaction(async tx => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."BusAvailability"
        WHERE id = ${ownedReservation.busAvailabilityId}
        FOR UPDATE
      `;
      if (!locked.length) throw new NotFoundException('Salida no encontrada.');

      const valid = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."ReservationBus"
        WHERE id = ${reservationId}
          AND status = 'PENDING'
          AND used IN ('ACTIVE', 'UNUSED')
          AND "createdAt" > CURRENT_TIMESTAMP
            - (${RESERVATION_BUS_HOLD_MS} * INTERVAL '1 millisecond')
      `;
      if (!valid.length) {
        throw new ConflictException(
          'La reserva no está pendiente o su retención de 15 minutos venció.',
        );
      }

      const reservation = await tx.reservationBus.findUniqueOrThrow({
        where: { id: reservationId },
        select: { id: true, totalPrice: true, createdAt: true, busId: true },
      });
      const amount = Number(reservation.totalPrice ?? 0);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new ConflictException('La reserva no tiene un importe válido.');
      }
      const approved = await tx.reservationPayment.findFirst({
        where: {
          reservationId,
          method: INDEPENDENT_PAYMENT_METHOD,
          status: 'approved',
        },
        select: { id: true },
      });
      if (approved) throw new ConflictException('La reserva ya fue pagada.');

      const existing = await tx.reservationPayment.findFirst({
        where: {
          reservationId,
          method: INDEPENDENT_PAYMENT_METHOD,
          status: { in: ACTIVE_PAYMENT_STATUSES },
        },
        orderBy: { createdAt: 'desc' },
      });
      const payment =
        existing ??
        (await tx.reservationPayment.create({
          data: {
            reservationId,
            amount,
            currency: INDEPENDENT_PAYMENT_CURRENCY,
            status: 'creating',
            method: INDEPENDENT_PAYMENT_METHOD,
          },
        }));
      const currency = payment.currency;
      if (!currency) {
        throw new ConflictException('El intento de pago independiente no tiene moneda definida.');
      }
      return {
        payment: { ...payment, currency },
        reservation,
        expiresAt: new Date(reservation.createdAt.getTime() + RESERVATION_BUS_HOLD_MS),
      };
    });
  }

  async attachPreference(paymentId: string, preferenceId: string, checkoutUrl: string) {
    const attached = await prisma.reservationPayment.updateMany({
      where: { id: paymentId, status: 'creating' },
      data: { preferenceId, checkoutUrl, status: 'pending' },
    });
    const current = await prisma.reservationPayment.findUnique({ where: { id: paymentId } });
    if (
      attached.count === 1 ||
      (current?.status === 'pending' &&
        current.preferenceId === preferenceId &&
        current.checkoutUrl === checkoutUrl)
    ) {
      return current;
    }
    throw new ConflictException('El intento de pago ya no admite asociar una preferencia.');
  }

  async beginWebhookEvent(input: {
    notificationId: string;
    resourceId: string;
    type: string;
    action?: string;
  }): Promise<boolean> {
    try {
      await prisma.paymentWebhookEvent.create({
        data: {
          provider: 'MERCADO_PAGO',
          notificationId: input.notificationId,
          resourceId: input.resourceId,
          type: input.type,
          action: input.action,
        },
      });
      return true;
    } catch (error) {
      if ((error as { code?: string }).code !== 'P2002') throw error;
    }
    const retried = await prisma.paymentWebhookEvent.updateMany({
      where: {
        provider: 'MERCADO_PAGO',
        notificationId: input.notificationId,
        OR: [
          { status: 'FAILED' },
          {
            status: 'PROCESSING',
            updatedAt: {
              lte: new Date(Date.now() - WEBHOOK_PROCESSING_TIMEOUT_MS),
            },
          },
        ],
      },
      data: {
        status: 'PROCESSING',
        error: null,
        attempts: { increment: 1 },
      },
    });
    return retried.count === 1;
  }

  async failWebhookEvent(notificationId: string, error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    await prisma.paymentWebhookEvent.updateMany({
      where: { provider: 'MERCADO_PAGO', notificationId },
      data: { status: 'FAILED', error: message.slice(0, 500) },
    });
  }

  async processVerifiedPayment(
    notificationId: string,
    providerPayment: VerifiedIndependentPayment,
  ) {
    const paymentRef = await prisma.reservationPayment.findFirst({
      where: {
        id: providerPayment.internalPaymentId,
        method: INDEPENDENT_PAYMENT_METHOD,
      },
      select: {
        id: true,
        reservation: { select: { busAvailabilityId: true } },
      },
    });
    if (!paymentRef) {
      throw new NotFoundException('El pago no pertenece al flujo independiente.');
    }

    return prisma.$transaction(async tx => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."BusAvailability"
        WHERE id = ${paymentRef.reservation.busAvailabilityId}
        FOR UPDATE
      `;
      if (!locked.length) throw new NotFoundException('Salida no encontrada.');
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."ReservationPayment"
        WHERE id = ${paymentRef.id}
        FOR UPDATE
      `;

      const payment = await tx.reservationPayment.findUniqueOrThrow({
        where: { id: paymentRef.id },
        include: {
          reservation: {
            include: { reservedSeats: { select: { seatId: true } } },
          },
        },
      });
      const duplicate = await tx.reservationPayment.findFirst({
        where: {
          providerPaymentId: providerPayment.providerPaymentId,
          id: { not: payment.id },
        },
        select: { id: true },
      });
      if (duplicate) {
        throw new ConflictException('Pago del proveedor asociado a otra operación.');
      }
      if (
        payment.providerUpdatedAt &&
        providerPayment.providerUpdatedAt &&
        providerPayment.providerUpdatedAt < payment.providerUpdatedAt
      ) {
        await this.finishWebhookEvent(tx, notificationId, payment.id);
        return { changed: false, reason: 'stale_provider_update' };
      }

      const status = providerPayment.status.toLowerCase();
      const reasons = this.validateProviderPayment(payment, providerPayment, status);
      const terminalRegression =
        (payment.status === 'approved' &&
          !['approved', 'refunded', 'charged_back'].includes(status)) ||
        (['refunded', 'charged_back'].includes(payment.status) && payment.status !== status);
      if (terminalRegression) reasons.push('invalid_terminal_transition');
      const baseUpdate = {
        providerPaymentId: providerPayment.providerPaymentId,
        statusDetail: providerPayment.statusDetail ?? null,
        providerUpdatedAt: providerPayment.providerUpdatedAt ?? new Date(),
      };

      if (reasons.length) {
        await tx.reservationPayment.update({
          where: { id: payment.id },
          data: {
            ...baseUpdate,
            ...(terminalRegression ? {} : { status }),
            requiresReconciliation: true,
            reconciliationReason: reasons.join(','),
          },
        });
        await this.finishWebhookEvent(tx, notificationId, payment.id);
        return { confirmed: false, requiresReconciliation: true };
      }

      if (status === 'refunded' || status === 'charged_back') {
        await tx.reservationPayment.update({
          where: { id: payment.id },
          data: {
            ...baseUpdate,
            status,
            refundedAt: status === 'refunded' ? new Date() : payment.refundedAt,
            requiresReconciliation: true,
            reconciliationReason: status,
          },
        });
        await this.finishWebhookEvent(tx, notificationId, payment.id);
        return { confirmed: false, requiresReconciliation: true };
      }

      if (status !== 'approved') {
        await tx.reservationPayment.update({
          where: { id: payment.id },
          data: {
            ...baseUpdate,
            status,
            cancelledAt: ['cancelled', 'rejected'].includes(status)
              ? new Date()
              : payment.cancelledAt,
          },
        });
        await this.finishWebhookEvent(tx, notificationId, payment.id);
        return { confirmed: false, requiresReconciliation: false };
      }

      // Un evento payment.updated posterior puede volver a informar el mismo
      // pago aprobado. No convierte una confirmación válida en conciliación.
      if (
        payment.status === 'approved' &&
        payment.reservation.status === 'ACCEPTED' &&
        (!payment.providerPaymentId ||
          payment.providerPaymentId === providerPayment.providerPaymentId)
      ) {
        await tx.reservationPayment.update({
          where: { id: payment.id },
          data: { ...baseUpdate, status: 'approved' },
        });
        await this.finishWebhookEvent(tx, notificationId, payment.id);
        return { confirmed: true, requiresReconciliation: false };
      }

      const anotherApproved = await tx.reservationPayment.findFirst({
        where: {
          reservationId: payment.reservationId,
          method: INDEPENDENT_PAYMENT_METHOD,
          status: 'approved',
          id: { not: payment.id },
        },
        select: { id: true },
      });
      if (anotherApproved) {
        await this.reconcileApproved(
          tx,
          payment.id,
          notificationId,
          baseUpdate,
          'multiple_approved_payments',
        );
        return { confirmed: false, requiresReconciliation: true };
      }

      const validReservation = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."ReservationBus"
        WHERE id = ${payment.reservationId}
          AND status = 'PENDING'
          AND used IN ('ACTIVE', 'UNUSED')
          AND "createdAt" > CURRENT_TIMESTAMP
            - (${RESERVATION_BUS_HOLD_MS} * INTERVAL '1 millisecond')
        FOR UPDATE
      `;
      if (!validReservation.length) {
        await this.reconcileApproved(
          tx,
          payment.id,
          notificationId,
          baseUpdate,
          'approved_after_reservation_expiration',
        );
        return { confirmed: false, requiresReconciliation: true };
      }

      const seatIds = payment.reservation.reservedSeats.map(seat => seat.seatId);
      const availability = await tx.busAvailability.findUnique({
        where: { id: payment.reservation.busAvailabilityId },
        select: {
          id: true,
          busId: true,
          available: true,
          status: true,
          endDate: true,
          bus: { select: { status: true } },
        },
      });
      const activeBus = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM public."Bus"
        WHERE id = ${payment.reservation.busId} AND status = 'ACTIVE'
        FOR SHARE
      `;
      if (
        !availability ||
        activeBus.length !== 1 ||
        availability.busId !== payment.reservation.busId ||
        !availability.available ||
        !availability.status ||
        availability.endDate <= new Date() ||
        availability.bus.status !== 'ACTIVE'
      ) {
        await this.reconcileApproved(
          tx,
          payment.id,
          notificationId,
          baseUpdate,
          'approved_for_unavailable_departure',
        );
        return { confirmed: false, requiresReconciliation: true };
      }
      const lockedSeats = seatIds.length
        ? await tx.$queryRaw<Array<{ id: string }>>`
            SELECT id FROM public."BusSeat"
            WHERE id = ANY(${seatIds}::text[])
            FOR SHARE
          `
        : [];
      const validSeatCount = seatIds.length
        ? await tx.busSeat.count({
            where: {
              id: { in: seatIds },
              busId: availability.busId,
              operationalStatus: 'ACTIVE',
            },
          })
        : 0;
      if (
        lockedSeats.length !== seatIds.length ||
        validSeatCount !== seatIds.length ||
        validSeatCount === 0
      ) {
        await this.reconcileApproved(
          tx,
          payment.id,
          notificationId,
          baseUpdate,
          'approved_with_invalid_seats',
        );
        return { confirmed: false, requiresReconciliation: true };
      }
      const conflicts = seatIds.length
        ? await tx.reservationSeatBus.count({
            where: {
              seatId: { in: seatIds },
              reservationBus: {
                id: { not: payment.reservationId },
                busAvailabilityId: payment.reservation.busAvailabilityId,
                used: { in: ['ACTIVE', 'UNUSED'] },
                OR: [
                  { status: 'ACCEPTED' },
                  { status: 'PENDING', createdAt: { gt: pendingBusHoldCutoff() } },
                ],
              },
            },
          })
        : 0;
      if (conflicts) {
        await this.reconcileApproved(
          tx,
          payment.id,
          notificationId,
          baseUpdate,
          'seat_conflict_after_payment',
        );
        return { confirmed: false, requiresReconciliation: true };
      }

      await tx.reservationPayment.update({
        where: { id: payment.id },
        data: {
          ...baseUpdate,
          status: 'approved',
          approvedAt: new Date(),
          requiresReconciliation: false,
          reconciliationReason: null,
        },
      });
      const confirmed = await tx.reservationBus.updateMany({
        where: {
          id: payment.reservationId,
          status: 'PENDING',
          used: { in: ['ACTIVE', 'UNUSED'] },
        },
        data: { status: 'ACCEPTED' },
      });
      if (confirmed.count !== 1) {
        throw new ConflictException('La reserva cambió durante la confirmación.');
      }
      await this.finishWebhookEvent(tx, notificationId, payment.id);
      return { confirmed: true, requiresReconciliation: false };
    });
  }

  async expirePendingReservations(limit = 50) {
    const candidates = await prisma.$queryRaw<
      Array<{
        id: string;
        busAvailabilityId: string;
      }>
    >`
      SELECT reservation.id, reservation."busAvailabilityId"
      FROM public."ReservationBus" AS reservation
      INNER JOIN public."Bus" AS bus ON bus.id = reservation."busId"
      INNER JOIN public."CompanyTenant" AS company ON company.id = bus."companyId"
      WHERE reservation.status = 'PENDING'
        AND reservation.used IN ('ACTIVE', 'UNUSED')
        AND company.type = 'INDEPENDIENTE'
        AND reservation."createdAt" <= CURRENT_TIMESTAMP
          - (${RESERVATION_BUS_HOLD_MS} * INTERVAL '1 millisecond')
      ORDER BY reservation."createdAt" ASC LIMIT ${limit}
    `;
    const expired: string[] = [];
    for (const candidate of candidates) {
      const changed = await prisma.$transaction(async tx => {
        const locked = await tx.$queryRaw<Array<{ id: string }>>`
          SELECT id FROM public."BusAvailability"
          WHERE id = ${candidate.busAvailabilityId}
          FOR UPDATE
        `;
        if (!locked.length) return false;
        const rows = await tx.$queryRaw<Array<{ id: string }>>`
          UPDATE public."ReservationBus"
          SET status = 'DENIED', used = 'CANCELED'
          WHERE id = ${candidate.id}
            AND status = 'PENDING'
            AND used IN ('ACTIVE', 'UNUSED')
            AND "createdAt" <= CURRENT_TIMESTAMP
              - (${RESERVATION_BUS_HOLD_MS} * INTERVAL '1 millisecond')
          RETURNING id
        `;
        if (!rows.length) return false;
        await tx.reservationPayment.updateMany({
          where: {
            reservationId: candidate.id,
            method: INDEPENDENT_PAYMENT_METHOD,
            status: { in: ACTIVE_PAYMENT_STATUSES },
          },
          data: { status: 'expired', cancelledAt: new Date() },
        });
        return true;
      });
      if (changed) expired.push(candidate.id);
    }
    return expired;
  }

  private validateProviderPayment(
    payment: { amount: unknown; currency: string | null },
    provider: VerifiedIndependentPayment,
    status: string,
  ) {
    const reasons: string[] = [];
    if (!KNOWN_PROVIDER_STATUSES.has(status)) reasons.push('unknown_status');
    if (Number(payment.amount).toFixed(2) !== provider.amount.toFixed(2)) {
      reasons.push('amount_mismatch');
    }
    if (payment.currency !== provider.currency) reasons.push('currency_mismatch');
    if (provider.liveMode !== provider.expectedLiveMode) {
      reasons.push('environment_mismatch');
    }
    if (provider.expectedCollectorId && provider.collectorId !== provider.expectedCollectorId) {
      reasons.push('collector_mismatch');
    }
    return reasons;
  }

  private async reconcileApproved(
    tx: Prisma.TransactionClient,
    paymentId: string,
    notificationId: string,
    baseUpdate: Record<string, unknown>,
    reason: string,
  ) {
    await tx.reservationPayment.update({
      where: { id: paymentId },
      data: {
        ...baseUpdate,
        status: 'approved',
        approvedAt: new Date(),
        requiresReconciliation: true,
        reconciliationReason: reason,
      },
    });
    await this.finishWebhookEvent(tx, notificationId, paymentId);
  }

  private async finishWebhookEvent(
    tx: Prisma.TransactionClient,
    notificationId: string,
    paymentId: string,
  ) {
    await tx.paymentWebhookEvent.update({
      where: {
        provider_notificationId: {
          provider: 'MERCADO_PAGO',
          notificationId,
        },
      },
      data: {
        status: 'PROCESSED',
        paymentId,
        processedAt: new Date(),
        error: null,
      },
    });
  }
}
