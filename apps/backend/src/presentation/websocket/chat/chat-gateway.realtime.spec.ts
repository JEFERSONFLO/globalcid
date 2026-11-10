const db = {
  user: { findUnique: jest.fn() },
};

jest.doMock('src/lib/prisma', () => ({ prisma: db }));
jest.doMock('src/infrastructure/persistence/prisma/app/chat/chat.repository', () => ({
  PrismaChatRepository: class PrismaChatRepository {},
}));

const { ChatGateway } = require('./chat-gateway');

describe('ChatGateway — sincronización de conversaciones', () => {
  const emitTo = jest.fn();
  const server = { to: jest.fn(() => ({ emit: emitTo })) };
  const repository = {
    findAllByUser: jest.fn(),
    findAllByDriver: jest.fn(),
    countUnreadByUser: jest.fn(),
    countUnreadByDriver: jest.fn(),
    isUserInChat: jest.fn(),
    sendMessage: jest.fn(),
    getParticipants: jest.fn(),
    markChatAsRead: jest.fn(),
  };
  const presence = {
    getUserIdBySocketId: jest.fn(),
    getSocketsByUserId: jest.fn(),
  };
  let gateway: any;

  beforeEach(() => {
    jest.resetAllMocks();
    server.to.mockImplementation(() => ({ emit: emitTo }));
    gateway = new ChatGateway({} as any, presence as any, repository as any);
    gateway.server = server as any;
    presence.getUserIdBySocketId.mockReturnValue('reader-account');
    repository.findAllByDriver.mockResolvedValue([]);
    repository.countUnreadByUser.mockResolvedValue(0);
    repository.countUnreadByDriver.mockResolvedValue(0);
  });

  it('suscribe al socket a chats nuevos al refrescar su bandeja', async () => {
    const client = { id: 'reader-socket', join: jest.fn(), emit: jest.fn() };
    repository.findAllByUser.mockResolvedValue([{ id: 'chat-new' }]);

    await gateway.handleGetChats(client as any);

    expect(repository.findAllByUser).toHaveBeenCalledWith(
      'reader-account', undefined, presence,
    );
    expect(client.join).toHaveBeenCalledWith('room:chat-new');
    expect(client.emit).toHaveBeenCalledWith('chat:conversations', [{ id: 'chat-new' }]);
  });

  it('no suscribe chats cuando falta autenticación', async () => {
    presence.getUserIdBySocketId.mockReturnValue(null);
    const client = { id: 'unknown', join: jest.fn(), emit: jest.fn() };

    await gateway.handleGetChats(client as any);

    expect(client.join).not.toHaveBeenCalled();
    expect(repository.findAllByUser).not.toHaveBeenCalled();
    expect(client.emit).toHaveBeenCalledWith('chat:error', { message: 'No autorizado' });
  });

  it('mantiene el listado heredado del conductor con salas autorizadas', async () => {
    const client = { id: 'driver-socket', join: jest.fn(), emit: jest.fn() };
    repository.findAllByDriver.mockResolvedValue([{ id: 'chat-driver' }]);

    await gateway.handleGetDriverChats(client as any, { search: 'Ana' });

    expect(repository.findAllByDriver).toHaveBeenCalledWith(
      'reader-account', 'Ana', presence,
    );
    expect(client.join).toHaveBeenCalledWith('room:chat-driver');
    expect(client.emit).toHaveBeenCalledWith('userChats', [{ id: 'chat-driver' }]);
  });

  it('el badge suma todos los mensajes sin leer, sin depender de búsquedas', async () => {
    const client = { id: 'driver-socket', emit: jest.fn() };
    repository.countUnreadByDriver.mockResolvedValue(5);

    await gateway.handleGetDriverUnread(client as any);

    expect(repository.countUnreadByDriver).toHaveBeenCalledWith('reader-account');
    expect(client.emit).toHaveBeenCalledWith('chat:driver_unread', 5);
  });

  it('adapta el envío heredado al flujo autorizado y persistente', async () => {
    const roomEmit = jest.fn();
    const client = {
      id: 'driver-socket',
      emit: jest.fn(),
      to: jest.fn(() => ({ emit: roomEmit })),
    };
    repository.isUserInChat.mockResolvedValue(true);
    repository.sendMessage.mockResolvedValue({ id: 'message-1', senderType: 'DRIVER' });
    repository.getParticipants.mockResolvedValue([]);

    await gateway.handleLegacySendMessage(client as any, {
      id: 'chat-driver',
      message: 'Hola pasajero',
    });

    expect(repository.sendMessage).toHaveBeenCalledWith('reader-account', {
      chatId: 'chat-driver',
      content: 'Hola pasajero',
    });
    expect(roomEmit).toHaveBeenCalledWith(
      'chat:receive_message',
      expect.objectContaining({ id: 'message-1', chatId: 'chat-driver' }),
    );
    expect(roomEmit).toHaveBeenCalledWith(
      'receiveMessage',
      expect.objectContaining({ message: 'Hola pasajero', chatId: 'chat-driver' }),
    );
  });

  it('publica en tiempo real un mensaje enviado desde la respuesta de la notificación', async () => {
    repository.getParticipants.mockResolvedValue([
      'sender-account',
      'receiver-account',
    ]);
    repository.findAllByUser.mockImplementation(async (accountId: string) => [
      { id: `chat-list-${accountId}` },
    ]);
    repository.findAllByDriver.mockResolvedValue([]);
    presence.getSocketsByUserId.mockImplementation((accountId: string) =>
      accountId === 'sender-account' ? ['sender-socket'] : ['receiver-socket'],
    );

    await gateway.publishPersistedMessage(
      'sender-account',
      'chat-1',
      'Respuesta rápida',
      { id: 'message-1', senderType: 'USER' },
    );

    const events = server.to.mock.calls.map((call: any[], index: number) => ({
      socketId: call[0],
      event: emitTo.mock.calls[index]?.[0],
      payload: emitTo.mock.calls[index]?.[1],
    }));
    expect(events).toEqual(expect.arrayContaining([
      expect.objectContaining({
        socketId: 'sender-socket',
        event: 'chat:message_sent',
        payload: expect.objectContaining({ id: 'message-1', isMine: true }),
      }),
      expect.objectContaining({
        socketId: 'receiver-socket',
        event: 'chat:receive_message',
        payload: expect.objectContaining({ id: 'message-1', isMine: false }),
      }),
      {
        socketId: 'receiver-socket',
        event: 'chat:updated',
        payload: [{ id: 'chat-list-receiver-account' }],
      },
    ]));
  });

  it('notifica lectura sin compartir la bandeja privada del lector', async () => {
    repository.isUserInChat.mockResolvedValue(true);
    repository.markChatAsRead.mockResolvedValue([
      { senderUserId: 'sender-user', senderDriverId: null },
    ]);
    db.user.findUnique.mockResolvedValue({ account_id: 'sender-account' });
    repository.findAllByUser.mockImplementation(async (accountId: string) =>
      accountId === 'reader-account'
        ? [{ id: 'chat-reader-private' }]
        : [{ id: 'chat-sender-private' }],
    );
    presence.getSocketsByUserId.mockImplementation((accountId: string) =>
      accountId === 'reader-account' ? ['reader-socket'] : ['sender-socket'],
    );

    await gateway.handleRead({ id: 'reader-socket' } as any, { chatId: 'chat-shared' });

    expect(repository.findAllByUser).toHaveBeenCalledWith(
      'sender-account', undefined, presence,
    );
    const events = server.to.mock.calls.map((call: any[], index: number) => ({
      socketId: call[0],
      event: emitTo.mock.calls[index]?.[0],
      payload: emitTo.mock.calls[index]?.[1],
    }));
    expect(events).toEqual(expect.arrayContaining([
      {
        socketId: 'sender-socket',
        event: 'chat:updated',
        payload: [{ id: 'chat-sender-private' }],
      },
      {
        socketId: 'reader-socket',
        event: 'chat:updated',
        payload: [{ id: 'chat-reader-private' }],
      },
    ]));
  });
});
