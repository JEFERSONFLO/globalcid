import {
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import {
  ReservationStatus,
  RideStatus,
  StatusTrip,
} from 'generated/prisma/client';

const tx = {
  trip: { findUnique: jest.fn() },
  driverRoute: { findUnique: jest.fn() },
  seat: {
    findMany: jest.fn(),
    updateMany: jest.fn(),
  },
  reservation: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  reservationSeat: {
    createMany: jest.fn(),
    findMany: jest.fn(),
  },
};

const db = {
  $transaction: jest.fn(),
  user: { findFirst: jest.fn() },
  reservation: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    updateMany: jest.fn(),
  },
  session: { findFirst: jest.fn() },
  route: { findUnique: jest.fn() },
};

jest.doMock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

jest.doMock('src/lib/prisma', () => ({ prisma: db }));

const { PrismaReservationsRepository } = require('./reservations.repository');

const notifications = { saveNotification: jest.fn() };
const firebase = { sendNotificationToDevice: jest.fn() };
const validations = {
  validateUserActiveAndScore: jest.fn(),
  validateDriverApprovedAndScore: jest.fn(),
  validateRouteAndCalculateCost: jest.fn(),
};
const actions = { reservationId: jest.fn() };

const repository = new PrismaReservationsRepository(
  notifications,
  firebase,
  validations,
  actions,
);

const reservationForAction = {
  id: 'reservation-1',
  routeId: 'route-1',
  passenger: { id: 'passenger-1', account_id: 'passenger-account' },
  route: { origin: 'Origen', destination: 'Destino' },
  trip: {
    id: 'trip-1',
    driverId: 'driver-1',
    tripNumber: '00001',
    status: StatusTrip.Available,
    driver: { user: { account_id: 'driver-account' } },
  },
};

describe('Reservas de conductores — integridad y autorización', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.$transaction.mockImplementation(async (callback) => callback(tx));
    validations.validateUserActiveAndScore.mockResolvedValue({
      user: {
        users: [
          {
            id: 'passenger-1',
            first_name: 'Pasajero',
            avatar: null,
          },
        ],
      },
    });
    validations.validateDriverApprovedAndScore.mockResolvedValue({
      driver: {
        id: 'driver-1',
        driverScore: 5,
        user: { account_id: 'driver-account' },
      },
    });
    tx.trip.findUnique.mockResolvedValue({
      driverId: 'driver-1',
      status: StatusTrip.Available,
      agreedPrice: 4,
    });
    tx.driverRoute.findUnique.mockResolvedValue({ route: { active: true } });
    jest
      .spyOn(repository, 'createAndFindAvailableTrip')
      .mockResolvedValue({ id: 'trip-1', status: StatusTrip.Available });
    tx.seat.findMany.mockResolvedValue([{ id: 'seat-1' }, { id: 'seat-2' }]);
    tx.seat.updateMany.mockResolvedValue({ count: 2 });
    tx.reservation.create.mockResolvedValue({
      id: 'reservation-1',
      createdAt: new Date('2026-11-01T12:00:00.000Z'),
    });
    tx.reservationSeat.createMany.mockResolvedValue({ count: 2 });
    notifications.saveNotification.mockResolvedValue(undefined);
    db.session.findFirst.mockResolvedValue(null);
    db.route.findUnique.mockResolvedValue({
      id: 'route-1',
      origin: 'Origen',
      destination: 'Destino',
    });
  });

  it('no crea una reserva si otra solicitud tomó uno de los asientos', async () => {
    tx.seat.updateMany.mockResolvedValue({ count: 1 });

    await expect(
      repository.reservation('passenger-account', {
        idDriver: 'driver-1',
        idRoute: 'route-1',
        idVehicle: 'vehicle-1',
        quotedFarePerSeat: 4,
        seats: [{ idSeat: 'seat-1' }, { idSeat: 'seat-2' }],
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(db.$transaction).toHaveBeenCalledWith(expect.any(Function), {
      isolationLevel: 'Serializable',
    });
    expect(tx.seat.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ isAvailable: true }),
        data: { isAvailable: false },
      }),
    );
    expect(tx.reservation.create).not.toHaveBeenCalled();
    expect(tx.reservationSeat.createMany).not.toHaveBeenCalled();
    expect(notifications.saveNotification).not.toHaveBeenCalled();
  });

  it('conserva en la reserva la tarifa del conductor, no la tarifa global de la ruta', async () => {
    const created = await repository.reservation('passenger-account', {
      idDriver: 'driver-1',
      idRoute: 'route-1',
      idVehicle: 'vehicle-1',
      quotedFarePerSeat: 4,
      seats: [{ idSeat: 'seat-1' }, { idSeat: 'seat-2' }],
    });

    expect(tx.reservation.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ creditUsed: 8, seatsReserved: 2 }),
    });
    expect(created.fare).toBe('8');
    expect(validations.validateRouteAndCalculateCost).not.toHaveBeenCalled();
  });

  it('rechaza la reserva si cambió la tarifa desde que el pasajero vio el precio', async () => {
    await expect(repository.reservation('passenger-account', {
      idDriver: 'driver-1',
      idRoute: 'route-1',
      idVehicle: 'vehicle-1',
      quotedFarePerSeat: 3,
      seats: [{ idSeat: 'seat-1' }],
    })).rejects.toBeInstanceOf(ConflictException);
    expect(tx.reservation.create).not.toHaveBeenCalled();
  });

  it('rechaza la solicitud si el conductor todavía no ha definido una tarifa', async () => {
    tx.trip.findUnique.mockResolvedValueOnce({
      driverId: 'driver-1', status: StatusTrip.Available, agreedPrice: null,
    });
    await expect(repository.reservation('passenger-account', {
      idDriver: 'driver-1',
      idRoute: 'route-1',
      idVehicle: 'vehicle-1',
      quotedFarePerSeat: 4,
      seats: [{ idSeat: 'seat-1' }],
    })).rejects.toThrow('El conductor aún no ha configurado la tarifa por asiento');
    expect(tx.reservation.create).not.toHaveBeenCalled();
  });

  it('al rechazar libera todos los asientos salvo los ocupados por otra reserva activa', async () => {
    actions.reservationId.mockResolvedValue(reservationForAction);
    db.user.findFirst.mockResolvedValue({ driverProfile: { id: 'driver-1' } });
    tx.reservation.findUnique.mockResolvedValue({
      id: 'reservation-1',
      status: ReservationStatus.PENDING,
      createdAt: new Date(),
      passengerId: 'passenger-1',
      trip: { id: 'trip-1', driverId: 'driver-1' },
    });
    tx.reservation.update.mockResolvedValue({
      id: 'reservation-1',
      status: ReservationStatus.REJECTED,
    });
    tx.reservationSeat.findMany
      .mockResolvedValueOnce([{ seatId: 'seat-1' }, { seatId: 'seat-2' }])
      .mockResolvedValueOnce([{ seatId: 'seat-2' }]);
    tx.seat.updateMany.mockResolvedValue({ count: 1 });

    await repository.reservationAction('driver-account', {
      reservationId: 'reservation-1',
      action: ReservationStatus.REJECTED,
    });

    expect(tx.seat.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['seat-1'] } },
      data: { isAvailable: true },
    });
    expect(tx.reservation.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: ReservationStatus.REJECTED }),
      }),
    );
  });

  it('rechaza una aceptación posterior a los 30 segundos', async () => {
    actions.reservationId.mockResolvedValue(reservationForAction);
    db.user.findFirst.mockResolvedValue({ driverProfile: { id: 'driver-1' } });
    tx.reservation.findUnique.mockResolvedValue({
      id: 'reservation-1',
      status: ReservationStatus.PENDING,
      createdAt: new Date(Date.now() - 35_000),
      passengerId: 'passenger-1',
      trip: { id: 'trip-1', driverId: 'driver-1' },
    });

    await expect(repository.reservationAction('driver-account', {
      reservationId: 'reservation-1',
      action: ReservationStatus.ACCEPTED,
    })).rejects.toThrow('El plazo de 30 segundos');
    expect(tx.reservation.update).not.toHaveBeenCalled();
  });

  it('expira la reserva de asientos y los libera sin tocar una reserva aceptada', async () => {
    db.reservation.findMany.mockResolvedValue([{ id: 'reservation-1' }]);
    tx.reservation.findUnique.mockResolvedValue({
      tripId: 'trip-1',
      passenger: { account_id: 'passenger-account' },
      trip: { driver: { user: { account_id: 'driver-account' } } },
    });
    tx.reservation.updateMany.mockResolvedValue({ count: 1 });
    tx.reservationSeat.findMany
      .mockResolvedValueOnce([{ seatId: 'seat-1' }, { seatId: 'seat-2' }])
      .mockResolvedValueOnce([{ seatId: 'seat-2' }]);

    const expired = await repository.expireUnansweredQuickReservations();
    expect(expired).toEqual([expect.objectContaining({ reservationId: 'reservation-1' })]);
    expect(tx.reservation.updateMany).toHaveBeenCalledWith({
      where: expect.objectContaining({ id: 'reservation-1', status: ReservationStatus.PENDING }),
      data: { status: ReservationStatus.DENIED, used: 'CANCELED' },
    });
    expect(tx.seat.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['seat-1'] } },
      data: { isAvailable: true },
    });

    jest.clearAllMocks();
    db.$transaction.mockImplementation(async (callback) => callback(tx));
    db.reservation.findMany.mockResolvedValue([{ id: 'reservation-1' }]);
    tx.reservation.findUnique.mockResolvedValue({
      tripId: 'trip-1', passenger: null, trip: null,
    });
    tx.reservation.updateMany.mockResolvedValue({ count: 0 });
    expect(await repository.expireUnansweredQuickReservations()).toEqual([]);
    expect(tx.seat.updateMany).not.toHaveBeenCalled();
  });

  it('solo el conductor asignado puede avanzar de ON_THE_WAY a PICKED_UP', async () => {
    db.user.findFirst.mockResolvedValue({ driverProfile: { id: 'driver-1' } });
    db.reservation.findUnique.mockResolvedValue({
      id: 'reservation-1',
      status: ReservationStatus.ACCEPTED,
      rideStatus: RideStatus.ON_THE_WAY,
      passenger: { account: { id: 'passenger-account' } },
      trip: { driverId: 'driver-2' },
    });

    await expect(
      repository.updateStatus('driver-account', {
        reservationId: 'reservation-1',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    db.reservation.findUnique.mockResolvedValue({
      id: 'reservation-1',
      status: ReservationStatus.ACCEPTED,
      rideStatus: RideStatus.WAITING,
      passenger: { account: { id: 'passenger-account' } },
      trip: { driverId: 'driver-1' },
    });

    await expect(
      repository.updateStatus('driver-account', {
        reservationId: 'reservation-1',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    db.reservation.findUnique.mockResolvedValue({
      id: 'reservation-1',
      status: ReservationStatus.ACCEPTED,
      rideStatus: RideStatus.ON_THE_WAY,
      passenger: { account: { id: 'passenger-account' } },
      trip: { driverId: 'driver-1' },
    });
    db.reservation.updateMany.mockResolvedValue({ count: 1 });

    await expect(
      repository.updateStatus('driver-account', {
        reservationId: 'reservation-1',
      }),
    ).resolves.toMatchObject({
      status: 'success',
      rideStatus: RideStatus.PICKED_UP,
      passengerId: 'passenger-account',
    });

    expect(db.reservation.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'reservation-1',
        status: ReservationStatus.ACCEPTED,
        rideStatus: RideStatus.ON_THE_WAY,
        trip: { driverId: 'driver-1' },
      },
      data: { rideStatus: RideStatus.PICKED_UP },
    });
  });
});
