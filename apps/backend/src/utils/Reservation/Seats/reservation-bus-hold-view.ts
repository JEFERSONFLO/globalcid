import { RESERVATION_BUS_HOLD_MS } from './reservation-bus-seat-lock';

type ReservationBusWithHold = {
  status: 'PENDING' | 'ACCEPTED' | 'DENIED' | 'REJECTED';
  used: 'ACTIVE' | 'COMPLETED' | 'UNUSED' | 'CANCELED' | 'REJECTED';
  createdAt: Date;
};

/**
 * Estado derivado para lectura. NO actualiza ReservationBus ni modifica su status.
 * La fecha límite coincide con la regla de ocupación (15 minutos).
 */
export function withReservationBusHoldView<T extends ReservationBusWithHold>(
  reservation: T,
  now: Date = new Date(),
): T & {
  effectiveStatus: T['status'] | 'EXPIRED';
  holdExpiresAt: Date | null;
  holdExpired: boolean;
} {
  const pendingActive = reservation.status === 'PENDING' &&
    (reservation.used === 'ACTIVE' || reservation.used === 'UNUSED');
  const holdExpiresAt = pendingActive
    ? new Date(reservation.createdAt.getTime() + RESERVATION_BUS_HOLD_MS)
    : null;
  const holdExpired = holdExpiresAt !== null && holdExpiresAt.getTime() <= now.getTime();
  return {
    ...reservation,
    effectiveStatus: holdExpired ? 'EXPIRED' : reservation.status,
    holdExpiresAt,
    holdExpired,
  };
}
