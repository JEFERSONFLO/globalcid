import { ForbiddenException, NotFoundException } from '@nestjs/common';

const db = {
  user: { findFirst: jest.fn() },
  participant: { findFirst: jest.fn(), findMany: jest.fn() },
  chat: { findFirst: jest.fn() },
  reservation: { findUnique: jest.fn() },
  trip: { findUnique: jest.fn() },
  message: {
    count: jest.fn(),
    create: jest.fn(),
    findMany: jest.fn(),
    updateMany: jest.fn(),
  },
  session: { findFirst: jest.fn() },
};

jest.doMock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));
jest.doMock('src/lib/prisma', () => ({ prisma: db }));

const { PrismaChatRepository } = require('./chat.repository');

const objectStorage = {
  resolveLocator: jest.fn(async (value: string) =>
    value.startsWith('s3://') ? `http://files.test/${value.slice(5)}` : value,
  ),
};
const firebase = { sendNotificationToDevice: jest.fn() };

describe('PrismaChatRepository — listado y acceso al chat', () => {
  let repository: any;

  beforeEach(() => {
    jest.resetAllMocks();
    objectStorage.resolveLocator.mockImplementation(async (value: string) =>
      value.startsWith('s3://') ? `http://files.test/${value.slice(5)}` : value,
    );
    repository = new PrismaChatRepository(firebase as any, objectStorage as any);
  });

  it('lista las conversaciones del conductor desde Participant', async () => {
    const createdAt = new Date('2026-10-30T18:00:00.000Z');
    db.user.findFirst.mockResolvedValue({
      id: 'user-driver',
      account_id: 'account-driver',
      driverProfile: { id: 'driver-profile' },
    });
    db.participant.findMany.mockResolvedValue([
      {
        id: 'participant-driver',
        chat: {
          id: 'chat-1',
          messages: [
            {
              id: 'message-2',
              content: 'Hola conductor',
              createdAt,
              read: false,
              senderUserId: 'user-passenger',
              senderDriverId: null,
            },
            {
              id: 'message-1',
              content: 'Hola',
              createdAt: new Date('2026-10-30T17:00:00.000Z'),
              read: true,
              senderUserId: null,
              senderDriverId: 'driver-profile',
            },
          ],
          participants: [
            {
              id: 'participant-driver',
              user: null,
              driver: {
                alias: 'Conductor',
                avatar: null,
                user: { account: { id: 'account-driver', phone: '900000000' } },
              },
            },
            {
              id: 'participant-passenger',
              user: {
                first_name: 'Ana',
                last_name: 'Pérez',
                avatar: 's3://globalcid-public/avatars/ana.png',
                account: { id: 'account-passenger', phone: '911111111' },
              },
              driver: null,
            },
          ],
        },
      },
    ]);
    db.message.count.mockResolvedValue(1);
    const presenceService = { isUserOnline: jest.fn().mockReturnValue(true) };

    const result = await repository.findAllByDriver(
      'account-driver',
      undefined,
      presenceService as any,
    );

    expect(db.participant.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { driverId: 'driver-profile' } }),
    );
    expect(result).toEqual([
      expect.objectContaining({
        id: 'chat-1',
        name: 'Ana Pérez',
        lastMessage: 'Hola conductor',
        time: createdAt.toISOString(),
        unread: 1,
        userId: 'account-passenger',
        passengerId: 'account-passenger',
        online: 'online',
        avatar: 'http://files.test/globalcid-public/avatars/ana.png',
      }),
    ]);
    expect(objectStorage.resolveLocator).toHaveBeenCalledWith(
      's3://globalcid-public/avatars/ana.png',
    );
    expect(presenceService.isUserOnline).toHaveBeenCalledWith('account-passenger');
    expect(db.message.count).toHaveBeenCalledWith({
      where: {
        chatId: 'chat-1',
        read: false,
        OR: [{ senderDriverId: null }, { senderDriverId: { not: 'driver-profile' } }],
      },
    });
  });

  it('solo devuelve mensajes de una conversación donde participa el usuario', async () => {
    db.user.findFirst.mockResolvedValue({ id: 'user-passenger' });
    db.chat.findFirst.mockResolvedValue({
      participants: [
        { userId: 'user-passenger', driverId: null },
        { userId: null, driverId: 'driver-profile' },
      ],
      messages: [
        {
          id: 'sent',
          senderType: 'USER',
          senderUserId: 'user-passenger',
          senderDriverId: null,
          content: 'Enviado',
          read: true,
          delivered: true,
          createdAt: new Date('2026-10-30T17:00:00.000Z'),
        },
        {
          id: 'received',
          senderType: 'DRIVER',
          senderUserId: null,
          senderDriverId: 'driver-profile',
          content: 'Recibido',
          read: false,
          delivered: true,
          createdAt: new Date('2026-10-30T18:00:00.000Z'),
        },
      ],
    });

    const result = await repository.myMessages('account-passenger', {
      conversationId: 'chat-1',
    });

    expect(db.chat.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'chat-1',
          participants: { some: { userId: 'user-passenger' } },
        },
      }),
    );
    expect(result.sentMessages.map((message: any) => message.id)).toEqual(['sent']);
    expect(result.receivedMessages.map((message: any) => message.id)).toEqual(['received']);
    expect(result.sentMessages[0]).toMatchObject({
      receiverType: 'DRIVER',
      receiverDriver: { id: 'driver-profile' },
      receiverUser: null,
    });
    expect(result.receivedMessages[0]).toMatchObject({
      receiverType: 'USER',
      receiverDriver: null,
      receiverUser: { id: 'user-passenger' },
    });
  });

  it('rechaza la consulta de mensajes si el usuario no pertenece al chat', async () => {
    db.user.findFirst.mockResolvedValue({ id: 'user-outsider' });
    db.chat.findFirst.mockResolvedValue(null);

    await expect(
      repository.myMessages('account-outsider', { conversationId: 'chat-private' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('solo devuelve mensajes de una conversación donde participa el conductor', async () => {
    db.user.findFirst.mockResolvedValue({
      driverProfile: { id: 'driver-profile' },
    });
    db.chat.findFirst.mockResolvedValue({
      participants: [
        { userId: null, driverId: 'driver-profile' },
        { userId: 'user-passenger', driverId: null },
      ],
      messages: [
        {
          id: 'sent-driver',
          senderType: 'DRIVER',
          senderUserId: null,
          senderDriverId: 'driver-profile',
          content: 'Enviado por conductor',
          read: true,
          delivered: true,
          createdAt: new Date('2026-10-30T17:00:00.000Z'),
        },
        {
          id: 'received-user',
          senderType: 'USER',
          senderUserId: 'user-passenger',
          senderDriverId: null,
          content: 'Enviado por pasajero',
          read: false,
          delivered: true,
          createdAt: new Date('2026-10-30T18:00:00.000Z'),
        },
      ],
    });

    const result = await repository.myMessagesDriver('account-driver', {
      conversationId: 'chat-1',
    });

    expect(db.chat.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'chat-1',
          participants: { some: { driverId: 'driver-profile' } },
        },
      }),
    );
    expect(result.sentMessages.map((message: any) => message.id)).toEqual(['sent-driver']);
    expect(result.receivedMessages.map((message: any) => message.id)).toEqual(['received-user']);
    expect(result.sentMessages[0]).toMatchObject({
      receiverType: 'USER',
      receiverDriver: null,
      receiverUser: { id: 'user-passenger' },
    });
    expect(result.receivedMessages[0]).toMatchObject({
      receiverType: 'DRIVER',
      receiverDriver: { id: 'driver-profile' },
      receiverUser: null,
    });
  });

  it('marca como leídos solo mensajes de chats donde participa el usuario', async () => {
    db.user.findFirst.mockResolvedValue({ id: 'user-passenger' });
    db.chat.findFirst.mockResolvedValue({ id: 'chat-1' });
    db.message.updateMany.mockResolvedValue({ count: 2 });

    const result = await repository.markMessagesAsRead('account-passenger', {
      conversationId: 'chat-1',
    });

    expect(db.message.updateMany).toHaveBeenCalledWith({
      where: {
        chatId: 'chat-1',
        read: false,
        OR: [{ senderUserId: { not: 'user-passenger' } }, { senderUserId: null }],
      },
      data: { read: true },
    });
    expect(result).toEqual({ count: 2 });
  });

  it('marca como leídos solo mensajes de chats donde participa el conductor', async () => {
    db.user.findFirst.mockResolvedValue({
      driverProfile: { id: 'driver-profile' },
    });
    db.chat.findFirst.mockResolvedValue({ id: 'chat-1' });
    db.message.updateMany.mockResolvedValue({ count: 3 });

    const result = await repository.markMessagesAsReadDriver('account-driver', {
      conversationId: 'chat-1',
    });

    expect(db.chat.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'chat-1',
          participants: { some: { driverId: 'driver-profile' } },
        },
      }),
    );
    expect(db.message.updateMany).toHaveBeenCalledWith({
      where: {
        chatId: 'chat-1',
        read: false,
        OR: [{ senderDriverId: { not: 'driver-profile' } }, { senderDriverId: null }],
      },
      data: { read: true },
    });
    expect(result).toEqual({ count: 3 });
  });

  it('envía las notificaciones de chat como data-only para que Notifee agregue acciones', async () => {
    db.user.findFirst.mockResolvedValue({
      id: 'user-passenger',
      account_id: 'account-passenger',
      first_name: 'Ana',
      last_name: 'Pérez',
      avatar: 's3://globalcid-public/avatars/ana.png',
      driverProfile: null,
    });
    db.participant.findFirst.mockResolvedValue({ id: 'sender-participant' });
    db.message.create.mockResolvedValue({ id: 'message-1', senderType: 'USER' });
    db.participant.findMany.mockResolvedValue([
      { user: { account_id: 'account-passenger' }, driver: null },
      {
        user: null,
        driver: { user: { account_id: 'account-driver' } },
      },
    ]);
    db.session.findFirst.mockResolvedValue({ token: 'receiver-fcm-token' });

    await repository.sendMessage('account-passenger', {
      chatId: 'chat-1',
      content: 'Hola conductor',
    });

    expect(firebase.sendNotificationToDevice).toHaveBeenCalledWith('receiver-fcm-token', {
      data: {
        type: 'chat',
        chatId: 'chat-1',
        senderType: 'USER',
        senderAccountId: 'account-passenger',
        senderName: 'Ana Pérez',
        avatar: 'http://files.test/globalcid-public/avatars/ana.png',
        message: 'Hola conductor',
      },
      android: { priority: 'high' },
    });
  });

  it('envía la notificación del conductor a los tokens registrados del pasajero', async () => {
    db.user.findFirst
      .mockResolvedValueOnce({
        id: 'user-driver',
        account_id: 'account-driver',
        first_name: 'Carlos',
        last_name: 'Conductor',
        avatar: '',
        driverProfile: { id: 'driver-profile' },
      })
      .mockResolvedValueOnce({
        fcmTokens: [{ token: 'passenger-device-token' }],
      });
    db.participant.findFirst.mockResolvedValue({
      userId: null,
      driverId: 'driver-profile',
    });
    db.message.create.mockResolvedValue({ id: 'message-driver', senderType: 'DRIVER' });
    db.participant.findMany.mockResolvedValue([
      {
        user: null,
        driver: { user: { account_id: 'account-driver' } },
      },
      { user: { account_id: 'account-passenger' }, driver: null },
    ]);

    await repository.sendMessage('account-driver', {
      chatId: 'chat-1',
      content: 'Hola pasajero',
    });

    expect(firebase.sendNotificationToDevice).toHaveBeenCalledWith(
      'passenger-device-token',
      expect.objectContaining({
        data: expect.objectContaining({
          chatId: 'chat-1',
          senderType: 'DRIVER',
          message: 'Hola pasajero',
        }),
      }),
    );
  });

  it.each([
    {
      role: 'pasajero',
      participant: { userId: 'user-dual', driverId: null },
      expected: {
        senderType: 'USER',
        senderUserId: 'user-dual',
        senderDriverId: null,
      },
    },
    {
      role: 'conductor',
      participant: { userId: null, driverId: 'driver-dual' },
      expected: {
        senderType: 'DRIVER',
        senderUserId: null,
        senderDriverId: 'driver-dual',
      },
    },
  ])(
    'una cuenta con ambos perfiles envía como $role según su Participant',
    async ({ participant, expected }) => {
      db.user.findFirst.mockResolvedValue({
        id: 'user-dual',
        account_id: 'account-dual',
        first_name: 'Alex',
        last_name: 'Dual',
        avatar: '',
        driverProfile: { id: 'driver-dual' },
      });
      db.participant.findFirst.mockResolvedValue(participant);
      db.participant.findMany.mockResolvedValue([]);
      db.message.create.mockResolvedValue({ id: 'message-dual' });

      await repository.sendMessage('account-dual', {
        chatId: 'chat-dual',
        content: 'Hola',
      });

      expect(db.message.create).toHaveBeenCalledWith({
        data: {
          chatId: 'chat-dual',
          content: 'Hola',
          ...expected,
        },
      });
    },
  );

  it('al leer como pasajero no modifica mensajes propios de una cuenta dual', async () => {
    db.user.findFirst.mockResolvedValue({
      id: 'user-dual',
      driverProfile: { id: 'driver-dual' },
    });
    db.participant.findFirst.mockResolvedValue({
      userId: 'user-dual',
      driverId: null,
    });
    db.message.findMany.mockResolvedValue([{ id: 'incoming-message' }]);

    await repository.markChatAsRead('chat-dual', 'account-dual');

    expect(db.message.findMany).toHaveBeenCalledWith({
      where: {
        chatId: 'chat-dual',
        read: false,
        senderUserId: null,
        senderDriverId: { not: 'driver-dual' },
      },
    });
    expect(db.message.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['incoming-message'] } },
      data: { read: true },
    });
  });

  it('rechaza nuevos mensajes cuando el viaje de la reserva concluyó', async () => {
    db.user.findFirst.mockResolvedValue({
      id: 'user-passenger',
      account_id: 'account-passenger',
      first_name: 'Ana',
      last_name: 'Pérez',
      avatar: '',
      driverProfile: null,
    });
    db.participant.findFirst.mockResolvedValue({ id: 'sender-participant' });
    db.chat.findFirst.mockResolvedValue({
      contextType: 'RESERVATION',
      contextId: 'reservation-1',
    });
    db.reservation.findUnique.mockResolvedValue({
      status: 'ACCEPTED',
      used: 'COMPLETED',
      rideStatus: 'DROPPED_OFF',
      trip: { status: 'Completed' },
    });

    await expect(
      repository.sendMessage('account-passenger', {
        chatId: 'chat-1',
        content: '¿Sigues ahí?',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(db.message.create).not.toHaveBeenCalled();
  });
});
