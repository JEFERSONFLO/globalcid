import { ConflictException, ForbiddenException } from '@nestjs/common';
import { ContextType, ConversationType, ReservationStatus } from 'generated/prisma/client';

const db = {
  reservation: { findUnique: jest.fn() },
  chat: { findFirst: jest.fn(), create: jest.fn() },
};

jest.doMock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

jest.doMock('src/lib/prisma', () => ({ prisma: db }));

const { PrismaChatRepository } = require('./chat.repository');

const acceptedReservation = {
  id: 'reservation-1',
  status: ReservationStatus.ACCEPTED,
  passenger: { id: 'passenger-1', account_id: 'account-passenger' },
  trip: {
    driverId: 'driver-1',
    driver: { user: { account_id: 'account-driver' } },
  },
};

describe('PrismaChatRepository — chat de reserva de conductor', () => {
  const repository = new PrismaChatRepository(
    {} as never,
    { resolveLocator: jest.fn() } as never,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    db.reservation.findUnique.mockResolvedValue(acceptedReservation);
    db.chat.findFirst.mockResolvedValue(null);
    db.chat.create.mockResolvedValue({ id: 'chat-1' });
  });

  it('crea el chat y ambos participantes sin mensaje ficticio', async () => {
    await expect(repository.createChat('reservation-1', 'account-passenger')).resolves.toEqual({ id: 'chat-1' });
    expect(db.chat.findFirst).toHaveBeenCalledWith({
      where: { contextType: ContextType.RESERVATION, contextId: 'reservation-1' },
    });
    expect(db.chat.create).toHaveBeenCalledWith({
      data: {
        conversationType: ConversationType.DIRECT,
        contextType: ContextType.RESERVATION,
        contextId: 'reservation-1',
        participants: { create: [{ userId: 'passenger-1' }, { driverId: 'driver-1' }] },
      },
    });
  });

  it('no permite que una cuenta ajena cree el chat', async () => {
    await expect(repository.createChat('reservation-1', 'intruso')).rejects.toBeInstanceOf(ForbiddenException);
    expect(db.chat.create).not.toHaveBeenCalled();
    expect(db.chat.findFirst).not.toHaveBeenCalled();
  });

  it('no crea conversaciones de reservas pendientes', async () => {
    db.reservation.findUnique.mockResolvedValue({ ...acceptedReservation, status: ReservationStatus.PENDING });
    await expect(repository.createChat('reservation-1', 'account-driver')).rejects.toBeInstanceOf(ConflictException);
    expect(db.chat.create).not.toHaveBeenCalled();
  });

  it('reutiliza un chat ya creado por la misma reserva', async () => {
    db.chat.findFirst.mockResolvedValue({ id: 'existing-chat' });
    await expect(repository.createChat('reservation-1', 'account-driver')).resolves.toEqual({ id: 'existing-chat' });
    expect(db.chat.create).not.toHaveBeenCalled();
  });

  it('permite la creación interna tras aceptar la reserva', async () => {
    await expect(repository.createChat('reservation-1')).resolves.toEqual({ id: 'chat-1' });
  });
});
