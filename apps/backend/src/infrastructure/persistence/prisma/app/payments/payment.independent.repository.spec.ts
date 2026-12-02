import { ConflictException } from '@nestjs/common';

const tx = {
  $queryRaw: jest.fn(),
  reservationBus: {
    findUniqueOrThrow: jest.fn(),
    updateMany: jest.fn(),
  },
  reservationPayment: {
    findFirst: jest.fn(),
    create: jest.fn(),
    findUniqueOrThrow: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  reservationSeatBus: { count: jest.fn() },
  busAvailability: { findUnique: jest.fn() },
  busSeat: { count: jest.fn() },
  paymentWebhookEvent: { update: jest.fn() },
};
const db = {
  $queryRaw: jest.fn(),
  $transaction: jest.fn(),
  reservationBus: { findFirst: jest.fn() },
  reservationPayment: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  paymentWebhookEvent: { create: jest.fn(), updateMany: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));

import { PrismaPaymentIndependentRepository } from './payment.independent.repository';

const repository = new PrismaPaymentIndependentRepository();
const reservation = {
  id: 'reservation-1',
  status: 'PENDING',
  used: 'UNUSED',
  busId: 'bus-1',
  busAvailabilityId: 'departure-1',
  reservedSeats: [{ seatId: 'seat-1' }],
};
const payment = {
  id: 'payment-1',
  reservationId: reservation.id,
  amount: 20,
  currency: 'PEN',
  status: 'pending',
  providerUpdatedAt: null,
  refundedAt: null,
  cancelledAt: null,
  reconciliationReason: null,
  reservation,
};
const approved = {
  providerPaymentId: 'mp-1',
  internalPaymentId: payment.id,
  status: 'approved',
  amount: 20,
  currency: 'PEN',
  liveMode: false,
  expectedLiveMode: false,
  providerUpdatedAt: new Date('2026-11-09T12:00:00Z'),
};

describe('Pagos de reservas independientes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.$transaction.mockImplementation(async callback => callback(tx));
    db.reservationPayment.findFirst.mockResolvedValue({
      id: payment.id,
      reservation: { busAvailabilityId: reservation.busAvailabilityId },
    });
    tx.$queryRaw.mockResolvedValue([{ id: 'locked' }]);
    tx.reservationPayment.findUniqueOrThrow.mockResolvedValue(payment);
    tx.reservationPayment.findFirst.mockResolvedValue(null);
    tx.reservationPayment.update.mockResolvedValue(payment);
    tx.reservationSeatBus.count.mockResolvedValue(0);
    tx.busAvailability.findUnique.mockResolvedValue({
      id: reservation.busAvailabilityId,
      busId: reservation.busId,
      available: true,
      status: true,
      endDate: new Date(Date.now() + 60_000),
      bus: { status: 'ACTIVE' },
    });
    tx.busSeat.count.mockResolvedValue(1);
    tx.reservationBus.updateMany.mockResolvedValue({ count: 1 });
    tx.paymentWebhookEvent.update.mockResolvedValue({});
    db.reservationPayment.updateMany.mockResolvedValue({ count: 1 });
    db.reservationPayment.findUnique.mockResolvedValue({
      ...payment,
      status: 'pending',
      preferenceId: 'preference-1',
      checkoutUrl: 'https://checkout',
    });
  });

  it('reutiliza el intento activo y no crea otra preferencia', async () => {
    db.reservationBus.findFirst.mockResolvedValue({
      id: reservation.id,
      busAvailabilityId: reservation.busAvailabilityId,
    });
    tx.reservationBus.findUniqueOrThrow.mockResolvedValue({
      id: reservation.id,
      totalPrice: 20,
      createdAt: new Date(),
      busId: 'bus-1',
    });
    tx.reservationPayment.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...payment, checkoutUrl: 'https://checkout' });

    const result = await repository.preparePayment('account-1', reservation.id);
    expect(result.payment.id).toBe(payment.id);
    expect(tx.reservationPayment.create).not.toHaveBeenCalled();
  });

  it('un pago pendiente o rechazado no confirma la reserva', async () => {
    await repository.processVerifiedPayment('notification-1', {
      ...approved,
      status: 'pending',
    });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'pending' }) }),
    );

    jest.clearAllMocks();
    db.$transaction.mockImplementation(async callback => callback(tx));
    db.reservationPayment.findFirst.mockResolvedValue({
      id: payment.id,
      reservation: { busAvailabilityId: reservation.busAvailabilityId },
    });
    tx.$queryRaw.mockResolvedValue([{ id: 'locked' }]);
    tx.reservationPayment.findUniqueOrThrow.mockResolvedValue(payment);
    tx.reservationPayment.findFirst.mockResolvedValue(null);
    tx.reservationPayment.update.mockResolvedValue(payment);
    tx.paymentWebhookEvent.update.mockResolvedValue({});
    await repository.processVerifiedPayment('notification-2', {
      ...approved,
      status: 'rejected',
    });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });

  it('confirma atómicamente solo un pago aprobado, vigente y sin conflictos', async () => {
    const result = await repository.processVerifiedPayment('notification-1', approved);
    expect(result).toEqual({ confirmed: true, requiresReconciliation: false });
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'approved' }) }),
    );
    expect(tx.reservationBus.updateMany).toHaveBeenCalledWith({
      where: {
        id: reservation.id,
        status: 'PENDING',
        used: { in: ['ACTIVE', 'UNUSED'] },
      },
      data: { status: 'ACCEPTED' },
    });
  });

  it('un evento posterior del mismo pago aprobado es idempotente', async () => {
    tx.reservationPayment.findUniqueOrThrow.mockResolvedValue({
      ...payment,
      status: 'approved',
      providerPaymentId: approved.providerPaymentId,
      reservation: { ...reservation, status: 'ACCEPTED' },
    });
    const result = await repository.processVerifiedPayment('notification-updated', approved);
    expect(result).toEqual({ confirmed: true, requiresReconciliation: false });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'approved' }),
      }),
    );
  });

  it('ignora una actualización del proveedor más antigua', async () => {
    tx.reservationPayment.findUniqueOrThrow.mockResolvedValue({
      ...payment,
      providerUpdatedAt: new Date('2026-11-09T12:02:00Z'),
    });
    const result = await repository.processVerifiedPayment('notification-stale', {
      ...approved,
      status: 'pending',
      providerUpdatedAt: new Date('2026-11-09T12:01:00Z'),
    });
    expect(result).toEqual({ changed: false, reason: 'stale_provider_update' });
    expect(tx.reservationPayment.update).not.toHaveBeenCalled();
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });

  it('un pago aprobado no retrocede por una notificación posterior pendiente', async () => {
    tx.reservationPayment.findUniqueOrThrow.mockResolvedValue({
      ...payment,
      status: 'approved',
      providerPaymentId: approved.providerPaymentId,
      reservation: { ...reservation, status: 'ACCEPTED' },
    });
    const result = await repository.processVerifiedPayment('notification-regression', {
      ...approved,
      status: 'pending',
      providerUpdatedAt: new Date('2026-11-09T12:01:00Z'),
    });
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          requiresReconciliation: true,
          reconciliationReason: 'invalid_terminal_transition',
        }),
      }),
    );
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });

  it('una devolución posterior queda registrada para conciliación', async () => {
    tx.reservationPayment.findUniqueOrThrow.mockResolvedValue({
      ...payment,
      status: 'approved',
      providerPaymentId: approved.providerPaymentId,
      reservation: { ...reservation, status: 'ACCEPTED' },
    });
    const result = await repository.processVerifiedPayment('notification-refund', {
      ...approved,
      status: 'refunded',
    });
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'refunded',
          requiresReconciliation: true,
          reconciliationReason: 'refunded',
        }),
      }),
    );
  });

  it('no confirma un pago aprobado fuera de plazo y lo envía a conciliación', async () => {
    tx.$queryRaw
      .mockResolvedValueOnce([{ id: 'departure-1' }])
      .mockResolvedValueOnce([{ id: 'payment-1' }])
      .mockResolvedValueOnce([]);
    const result = await repository.processVerifiedPayment('notification-1', approved);
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'approved',
          reconciliationReason: 'approved_after_reservation_expiration',
        }),
      }),
    );
  });

  it('rechaza importe o moneda inconsistentes sin confirmar', async () => {
    const result = await repository.processVerifiedPayment('notification-1', {
      ...approved,
      amount: 19,
      currency: 'USD',
    });
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          reconciliationReason: 'amount_mismatch,currency_mismatch',
        }),
      }),
    );
  });

  it('no confirma si el pago pertenece a otro receptor', async () => {
    const result = await repository.processVerifiedPayment('notification-1', {
      ...approved,
      collectorId: 'collector-other',
      expectedCollectorId: 'collector-configured',
    });
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ reconciliationReason: 'collector_mismatch' }),
      }),
    );
  });

  it('no confirma si la salida o el bus dejaron de estar disponibles', async () => {
    tx.busAvailability.findUnique.mockResolvedValue({
      id: reservation.busAvailabilityId,
      busId: reservation.busId,
      available: false,
      status: true,
      endDate: new Date(Date.now() + 60_000),
      bus: { status: 'ACTIVE' },
    });
    const result = await repository.processVerifiedPayment('notification-unavailable', approved);
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          reconciliationReason: 'approved_for_unavailable_departure',
        }),
      }),
    );
  });

  it('no confirma si la salida ya finalizó', async () => {
    tx.busAvailability.findUnique.mockResolvedValue({
      id: reservation.busAvailabilityId,
      busId: reservation.busId,
      available: true,
      status: true,
      endDate: new Date(Date.now() - 60_000),
      bus: { status: 'ACTIVE' },
    });
    const result = await repository.processVerifiedPayment('notification-finished', approved);
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });

  it('no confirma si el bus dejó de estar activo', async () => {
    tx.busAvailability.findUnique.mockResolvedValue({
      id: reservation.busAvailabilityId,
      busId: reservation.busId,
      available: true,
      status: true,
      endDate: new Date(Date.now() + 60_000),
      bus: { status: 'MAINTENANCE' },
    });
    const result = await repository.processVerifiedPayment('notification-inactive-bus', approved);
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });

  it('no confirma si un asiento dejó de estar operativo', async () => {
    tx.busSeat.count.mockResolvedValue(0);
    const result = await repository.processVerifiedPayment('notification-invalid-seat', approved);
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ reconciliationReason: 'approved_with_invalid_seats' }),
      }),
    );
  });

  it('no asocia una preferencia a un intento expirado', async () => {
    db.reservationPayment.updateMany.mockResolvedValue({ count: 0 });
    db.reservationPayment.findUnique.mockResolvedValue({
      ...payment,
      status: 'expired',
      preferenceId: null,
      checkoutUrl: null,
    });
    await expect(
      repository.attachPreference(payment.id, 'preference-1', 'https://checkout'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('reconoce como idempotente una preferencia ya asociada', async () => {
    db.reservationPayment.updateMany.mockResolvedValue({ count: 0 });
    const current = {
      ...payment,
      status: 'pending',
      preferenceId: 'preference-1',
      checkoutUrl: 'https://checkout',
    };
    db.reservationPayment.findUnique.mockResolvedValue(current);
    await expect(
      repository.attachPreference(payment.id, 'preference-1', 'https://checkout'),
    ).resolves.toEqual(current);
  });

  it('un segundo pago aprobado no vuelve a confirmar la reserva', async () => {
    tx.reservationPayment.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'other-approved' });
    const result = await repository.processVerifiedPayment('notification-1', approved);
    expect(result).toEqual({ confirmed: false, requiresReconciliation: true });
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });

  it('la expiración cierra solo candidatos todavía pendientes', async () => {
    db.$queryRaw.mockResolvedValue([
      { id: reservation.id, busAvailabilityId: reservation.busAvailabilityId },
    ]);
    tx.$queryRaw
      .mockResolvedValueOnce([{ id: reservation.busAvailabilityId }])
      .mockResolvedValueOnce([{ id: reservation.id }]);
    tx.reservationPayment.updateMany.mockResolvedValue({ count: 1 });
    expect(await repository.expirePendingReservations()).toEqual([reservation.id]);
    expect(tx.reservationPayment.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'expired' }) }),
    );
  });

  it('si la reserva cambia durante la confirmación, revierte con conflicto', async () => {
    tx.reservationBus.updateMany.mockResolvedValue({ count: 0 });
    await expect(
      repository.processVerifiedPayment('notification-1', approved),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
