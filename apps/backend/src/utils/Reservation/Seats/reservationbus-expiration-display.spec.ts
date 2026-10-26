import { withReservationBusHoldView } from './reservation-bus-hold-view';

describe('ReservationBus — estado de vencimiento solo para lectura', () => {
  const now = new Date('2026-10-17T15:00:00.000Z');
  const reservation = (minutesOld: number) => ({
    id: 'r-1', status: 'PENDING' as const, used: 'UNUSED' as const,
    createdAt: new Date(now.getTime() - minutesOld * 60_000),
  });

  it('PENDING de 14 minutos sigue retenido y expone fecha límite', () => {
    const result = withReservationBusHoldView(reservation(14), now);
    expect(result.status).toBe('PENDING');
    expect(result.effectiveStatus).toBe('PENDING');
    expect(result.holdExpired).toBe(false);
    expect(result.holdExpiresAt).toEqual(new Date(now.getTime() + 60_000));
  });

  it('exactamente a los 15 minutos muestra EXPIRED sin mutar la reserva', () => {
    const original = reservation(15);
    const result = withReservationBusHoldView(original, now);
    expect(result.status).toBe('PENDING');
    expect(original.status).toBe('PENDING');
    expect(result.effectiveStatus).toBe('EXPIRED');
    expect(result.holdExpired).toBe(true);
    expect(result.holdExpiresAt).toEqual(now);
  });

  it('ACCEPTED nunca pasa a EXPIRED aunque tenga varios días', () => {
    const result = withReservationBusHoldView({ ...reservation(30_000), status: 'ACCEPTED' as const }, now);
    expect(result.effectiveStatus).toBe('ACCEPTED');
    expect(result.holdExpiresAt).toBeNull();
    expect(result.holdExpired).toBe(false);
  });

  it('REJECTED histórico mantiene su estado y no inventa una retención', () => {
    const result = withReservationBusHoldView({ ...reservation(30_000), status: 'REJECTED' as const, used: 'REJECTED' as const }, now);
    expect(result.effectiveStatus).toBe('REJECTED');
    expect(result.holdExpiresAt).toBeNull();
    expect(result.holdExpired).toBe(false);
  });

  it('PENDING con uso CANCELED no se presenta como retención vencida', () => {
    const result = withReservationBusHoldView({ ...reservation(30), used: 'CANCELED' as const }, now);
    expect(result.effectiveStatus).toBe('PENDING');
    expect(result.holdExpiresAt).toBeNull();
    expect(result.holdExpired).toBe(false);
  });
});
