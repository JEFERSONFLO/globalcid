const validateAndLock = jest.fn();
jest.mock('src/utils/Reservation/Seats/reservation-bus-seat-lock', () => ({
  parseReservationBusSeatIds: (value: string) => value.split(','),
  validateAndLockBusSeatReservation: (...args: unknown[]) => validateAndLock(...args),
}));

const tx = {
  $queryRaw: jest.fn(),
  reservationBus: { findUnique: jest.fn(), create: jest.fn() },
};
const db = {
  $transaction: jest.fn(),
  account: { findFirst: jest.fn() },
  notificationCompanyTenant: { create: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));

import { PrismaIndependentRepository } from './independent.repository';

const repository = new PrismaIndependentRepository();
const request = {
  busId: 'bus-1',
  idRoute: 'route-1',
  seatIds: 'seat-1,seat-2',
  busAvailabilityId: 'departure-1',
};
const existing = {
  id: 'reservation-1',
  passengerId: 'passenger-1',
  busId: request.busId,
  routeId: request.idRoute,
  busAvailabilityId: request.busAvailabilityId,
  totalPrice: 20,
  reservedSeats: [{ seatId: 'seat-2' }, { seatId: 'seat-1' }],
};

describe('Reserva independiente idempotente', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.$transaction.mockImplementation(async callback => callback(tx));
    db.account.findFirst.mockResolvedValue({
      status: 'Active',
      users: [
        {
          id: 'passenger-1',
          passengerScore: [{ currentScore: 100 }],
          freeTrips: [],
        },
      ],
    });
    tx.$queryRaw.mockResolvedValue([{ id: request.busAvailabilityId }]);
    db.notificationCompanyTenant.create.mockResolvedValue({});
  });

  it('devuelve la misma reserva y no repite efectos externos', async () => {
    tx.reservationBus.findUnique.mockResolvedValue(existing);
    const result = await repository.reservationcompany('account-1', request, 'request-1');
    expect(result).toBe(existing);
    expect(validateAndLock).not.toHaveBeenCalled();
    expect(tx.reservationBus.create).not.toHaveBeenCalled();
    expect(db.notificationCompanyTenant.create).not.toHaveBeenCalled();
  });

  it('crea una sola reserva nueva con la clave de idempotencia', async () => {
    tx.reservationBus.findUnique.mockResolvedValue(null);
    validateAndLock.mockResolvedValue({
      id: request.busAvailabilityId,
      busId: request.busId,
      routeId: request.idRoute,
      price: 10,
    });
    tx.reservationBus.create.mockResolvedValue(existing);
    await repository.reservationcompany('account-1', request, 'request-1');
    expect(tx.reservationBus.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        requestId: 'request-1',
        seatsReserved: 2,
        totalPrice: 20,
        status: 'PENDING',
      }),
      include: { reservedSeats: true },
    });
    expect(db.notificationCompanyTenant.create).toHaveBeenCalledTimes(1);
  });
});
