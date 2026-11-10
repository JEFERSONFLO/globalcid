import {
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
import { PrismaChatRepository } from 'src/infrastructure/persistence/prisma/app/chat/chat.repository';
import { prisma } from 'src/lib/prisma';
import { SendMessageDto } from 'src/aplication/dtos/app/chat/gateway.dto';

@WebSocketGateway({
    cors: { origin: '*' },
    namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server!: Server;

    constructor(
        private readonly jwtService: JwtService,
        private readonly presenceService: PresenceService,
        private readonly prismaChatRepository: PrismaChatRepository,
    ) { }
    private messageRate = new Map<string, number>();
    private RATE_LIMIT_MS = 500; // 0.5 segundos
    private async getUnreadCounts(accountId: string) {
        const [passenger, driver] = await Promise.all([
            this.prismaChatRepository.countUnreadByUser(accountId),
            this.prismaChatRepository.countUnreadByDriver(accountId),
        ]);
        return { passenger, driver };
    }

    async notifyTripClosed(tripId: string) {
        const reservations = await prisma.reservation.findMany({
            where: { tripId },
            select: { id: true },
        });
        if (!reservations.length) return;

        const chats = await prisma.chat.findMany({
            where: {
                contextType: 'RESERVATION',
                contextId: { in: reservations.map((reservation) => reservation.id) },
            },
            select: { id: true },
        });

        for (const chat of chats) {
            this.server.to(`room:${chat.id}`).emit('chat:state', {
                chatId: chat.id,
                canWrite: false,
                closedMessage: PrismaChatRepository.CLOSED_CHAT_MESSAGE,
            });
        }
    }

    async publishPersistedMessage(
        senderAccountId: string,
        chatId: string,
        content: string,
        message: { id: string; senderType: string; createdAt?: Date },
    ) {
        const messagePayload = {
            id: message.id,
            chatId,
            from: senderAccountId,
            senderType: message.senderType,
            content,
            at: message.createdAt?.toISOString() ?? new Date().toISOString(),
        };

        const participants = await this.prismaChatRepository.getParticipants(
            chatId,
            senderAccountId,
        );

        for (const accountId of participants) {
            const sockets = this.presenceService.getSocketsByUserId(accountId);
            if (!sockets.length) continue;

            const updatedChats = await this.prismaChatRepository.findAllByUser(
                accountId,
                undefined,
                this.presenceService,
            );
            const updatedDriverChats = await this.prismaChatRepository.findAllByDriver(
                accountId,
                undefined,
                this.presenceService,
            );
            const unread = await this.getUnreadCounts(accountId);

            sockets.forEach((socketId) => {
                if (accountId === senderAccountId) {
                    this.server.to(socketId).emit('chat:message_sent', {
                        ...messagePayload,
                        isMine: true,
                    });
                } else {
                    this.server.to(socketId).emit('chat:receive_message', {
                        ...messagePayload,
                        isMine: false,
                    });
                    this.server.to(socketId).emit('receiveMessage', {
                        ...messagePayload,
                        message: content,
                        isMine: false,
                    });
                }

                this.server.to(socketId).emit('chat:updated', updatedChats);
                this.server.to(socketId).emit('userChats', updatedDriverChats);
                this.server.to(socketId).emit('chat:user_unread', unread.passenger);
                this.server.to(socketId).emit('chat:driver_unread', unread.driver);
            });
        }
    }
    // ===============================
    // 🔌 CONNECTION
    // ===============================
    async handleConnection(client: Socket) {
        try {
            const token =
                client.handshake.auth?.token ||
                client.handshake.headers['authorization']?.split(' ')[1] ||
                (client.handshake.query?.token as string);

            if (!token) {
                console.log('❌ No token');
                return client.disconnect();
            }

            const decoded = this.jwtService.verify(token);
            const accountId = decoded.account_id ?? decoded.id;

            this.presenceService.addConnection(client.id, accountId);

            const chats = await this.prismaChatRepository.findAllByUser(
                accountId,
                undefined,
                this.presenceService,
            );

            for (const chat of chats) {
                client.join(`room:${chat.id}`);
            }

            client.emit('chat:connected', { accountId });
            client.emit('chat:conversations', chats);
            const unread = await this.getUnreadCounts(accountId);
            client.emit('chat:user_unread', unread.passenger);
            client.emit('chat:driver_unread', unread.driver);

            // ✅ Notificar a todos sus contactos que este usuario se conectó
            await this.notifyContactsStatusChange(accountId);

        } catch (err: any) {
            console.error('❌ ERROR REAL:', err.message);
            client.disconnect();
        }
    }


    // ===============================
    // ❌ DISCONNECT
    // ===============================
    async handleDisconnect(client: Socket) {
        const accountId = this.presenceService.getUserIdBySocketId(client.id);
        this.presenceService.removeConnection(client.id);

        if (accountId) {
            // ✅ Notificar a todos sus contactos que este usuario se desconectó
            await this.notifyContactsStatusChange(accountId);
        }
    }

    private async notifyContactsStatusChange(accountId: string) {
        // 1. Obtener todos los participantes de los chats de este usuario
        const myChats = await this.prismaChatRepository.getContactAccountIds(accountId);

        for (const contactAccountId of myChats) {
            // 2. Por cada contacto, buscar sus sockets activos
            const sockets = this.presenceService.getSocketsByUserId(contactAccountId);
            if (!sockets.length) continue;

            // 3. Recalcular sus conversaciones con el online status actualizado
            const updatedChats = await this.prismaChatRepository.findAllByUser(
                contactAccountId,
                undefined,
                this.presenceService,
            );
            const updatedDriverChats = await this.prismaChatRepository.findAllByDriver(
                contactAccountId,
                undefined,
                this.presenceService,
            );
            const unread = await this.getUnreadCounts(contactAccountId);

            // 4. Emitir al contacto sus chats actualizados
            sockets.forEach((socketId) => {
                this.server.to(socketId).emit('chat:updated', updatedChats);
                this.server.to(socketId).emit('userChats', updatedDriverChats);
                this.server.to(socketId).emit('chat:user_unread', unread.passenger);
                this.server.to(socketId).emit('chat:driver_unread', unread.driver);
            });
        }
    }
    // ===============================
    // 📩 SEND MESSAGE
    // ===============================
    @SubscribeMessage('chat:send_message')
    async handleSendMessage(
        client: Socket,
        payload: SendMessageDto
    ) {
        const senderId = this.presenceService.getUserIdBySocketId(client.id);
        if (!senderId) return;

        // ===============================
        // ⚡ RATE LIMIT
        // ===============================
        const now = Date.now();
        const last = this.messageRate.get(senderId) || 0;

        if (now - last < this.RATE_LIMIT_MS) {
            return client.emit('chat:error', {
                message: 'Estás enviando mensajes muy rápido',
            });
        }

        this.messageRate.set(senderId, now);

        try {
            // ===============================
            // 🔒 VALIDACIÓN RUNTIME
            // ===============================
            if (
                !payload ||
                typeof payload.chatId !== 'string' ||
                typeof payload.message !== 'string'
            ) {
                return client.emit('chat:error', { message: 'Payload inválido' });
            }

            const messageText = payload.message.trim();

            if (!messageText) {
                return client.emit('chat:error', { message: 'Mensaje vacío' });
            }

            if (messageText.length > 1000) {
                return client.emit('chat:error', { message: 'Mensaje demasiado largo' });
            }

            // ===============================
            // 🧼 SANITIZACIÓN (XSS)
            // ===============================
            const cleanMessage = messageText.replace(/<[^>]*>?/gm, '');

            if (!cleanMessage) {
                return client.emit('chat:error', { message: 'Mensaje inválido' });
            }

            // ===============================
            // 🔐 VALIDAR ACCESO AL CHAT
            // ===============================
            const isAllowed = await this.prismaChatRepository.isUserInChat(
                senderId,
                payload.chatId,
            );

            if (!isAllowed) {
                return client.emit('chat:error', {
                    message: 'No perteneces a este chat',
                });
            }

            // ===============================
            // 💾 GUARDAR MENSAJE EN BD
            // ===============================
            const message = await this.prismaChatRepository.sendMessage(
                senderId,
                {
                    chatId: payload.chatId,
                    content: cleanMessage,
                },
            );

            const room = `room:${payload.chatId}`;

            const messagePayload = {
                id: message.id,
                chatId: payload.chatId,
                from: senderId,
                senderType: message.senderType,
                content: cleanMessage,
                at: new Date().toISOString(),
            };

            // ===============================
            // 📡 EMITIR A LOS OTROS EN EL ROOM
            // ===============================
            client.to(room).emit('chat:receive_message', {
                ...messagePayload,
                isMine: false,
            });

            // Compatibilidad con la pantalla activa del conductor, que todavía
            // consume el nombre heredado del evento.
            client.to(room).emit('receiveMessage', {
                ...messagePayload,
                message: cleanMessage,
                isMine: false,
            });

            // ===============================
            // ✅ CONFIRMAR AL SENDER
            // ===============================
            client.emit('chat:message_sent', {
                ...messagePayload,
                isMine: true,
            });

            // ===============================
            // 🔄 ACTUALIZAR LISTA DE CHATS
            //    para todos los participantes
            // ===============================
            const participants = await this.prismaChatRepository.getParticipants(
                payload.chatId,
                senderId,
            );

            for (const userId of participants) {
                const sockets = this.presenceService.getSocketsByUserId(userId);
                if (!sockets.length) continue;

                const updatedChats = await this.prismaChatRepository.findAllByUser(
                    userId,
                    undefined,
                    this.presenceService,
                );
                const updatedDriverChats =
                    await this.prismaChatRepository.findAllByDriver(
                        userId,
                        undefined,
                        this.presenceService,
                    );
                const unread = await this.getUnreadCounts(userId);

                sockets.forEach((socketId) => {
                    this.server.to(socketId).emit('chat:updated', updatedChats);
                    this.server.to(socketId).emit('userChats', updatedDriverChats);
                    this.server.to(socketId).emit('chat:user_unread', unread.passenger);
                    this.server.to(socketId).emit('chat:driver_unread', unread.driver);
                });
            }

        } catch (err: any) {
            console.error('❌ send_message:', err.message);
            client.emit('chat:error', {
                message:
                    err?.message === PrismaChatRepository.CLOSED_CHAT_MESSAGE
                        ? err.message
                        : 'Error al enviar mensaje',
            });
        }
    }

    @SubscribeMessage('sendMessage')
    async handleLegacySendMessage(
        client: Socket,
        payload: { id?: unknown; message?: unknown },
    ) {
        if (
            !payload ||
            typeof payload.id !== 'string' ||
            typeof payload.message !== 'string'
        ) {
            return client.emit('chat:error', { message: 'Payload inválido' });
        }

        return this.handleSendMessage(client, {
            chatId: payload.id,
            message: payload.message,
        });
    }
    private async buildSenderAccountId(msg: any): Promise<string | null> {
        if (msg.senderUserId) {
            const user = await prisma.user.findUnique({
                where: { id: msg.senderUserId },
                select: { account_id: true },
            });
            return user?.account_id || null;
        }

        if (msg.senderDriverId) {
            const driver = await prisma.driverProfile.findUnique({
                where: { id: msg.senderDriverId },
                include: {
                    user: { select: { account_id: true } },
                },
            });
            return driver?.user?.account_id || null;
        }

        return null;
    }

    @SubscribeMessage('chat:delivered')
    async handleDelivered(
        client: Socket,
        payload: { messageId: string }
    ) {
        if (!payload?.messageId) return;
        const userId =
            this.presenceService.getUserIdBySocketId(client.id);
        if (!userId) return;

        // 🔍 1. Obtener mensaje SIN modificar
        const msg = await prisma.message.findUnique({
            where: { id: payload.messageId },
        });

        if (!msg) return;


        // 🔥 3. Recién aquí marcar como entregado
        await this.prismaChatRepository.markAsDelivered(
            payload.messageId, userId
        );

        // 🔥 4. Notificar al sender
        const senderId = await this.buildSenderAccountId(msg);
        if (!senderId) return;

        const senderSockets =
            this.presenceService.getSocketsByUserId(senderId);

        senderSockets.forEach((socketId) => {
            this.server.to(socketId).emit('chat:message_status', {
                messageId: payload.messageId,
                status: 'delivered',
            });
        });
    }
    @SubscribeMessage('chat:read')
    async handleRead(
        client: Socket,
        payload: { chatId: string },
    ) {
        console.log('📩 [chat:read] Evento recibido');
        console.log('➡️ Payload:', payload);
        console.log('🧩 Socket ID:', client.id);

        if (!payload?.chatId) {
            console.log('❌ chatId no existe en payload');
            return;
        }

        const userId =
            this.presenceService.getUserIdBySocketId(client.id);

        console.log('👤 userId obtenido:', userId);

        if (!userId) {
            console.log('❌ No se encontró userId para socket');
            return;
        }

        // 🔐 1. Validar acceso al chat
        console.log('🔐 Validando acceso al chat...');
        const isAllowed =
            await this.prismaChatRepository.isUserInChat(
                userId,
                payload.chatId,
            );

        console.log('🟡 isAllowed:', isAllowed);

        if (!isAllowed) {
            console.log('⛔ Usuario no pertenece al chat');
            return;
        }

        // 🔥 2. Marcar como leído (DB)
        console.log('🔥 Marcando mensajes como leídos...');
        const messages =
            await this.prismaChatRepository.markChatAsRead(
                payload.chatId,
                userId,
            );

        console.log('📨 Mensajes actualizados:', messages?.length || 0);

        if (!messages.length) {
            console.log('⚠️ No hay mensajes para marcar como leídos');
            return;
        }

        // 🧠 3. Precalcular chats actualizados UNA sola vez
        console.log('🧠 Obteniendo chats actualizados...');
        const updatedChats =
            await this.prismaChatRepository.findAllByUser(
                userId,
                undefined,
                this.presenceService,
            );

        console.log('📦 Chats actualizados listos');

        // 🧩 4. Resolver senders únicos
        const senderIds = new Set<string>();

        console.log('🧩 Procesando senders...');
        await Promise.all(
            messages.map(async (msg) => {
                const senderId =
                    await this.buildSenderAccountId(msg);

                console.log('➡️ Sender detectado:', senderId);

                if (senderId && senderId !== userId) {
                    senderIds.add(senderId);
                }
            }),
        );

        console.log('📡 Senders únicos:', [...senderIds]);

        // 📡 5. Emit a senders
        for (const senderId of senderIds) {
            const sockets = this.presenceService.getSocketsByUserId(senderId);
            if (!sockets.length) continue;

            // Cada cuenta recibe únicamente su propia bandeja de conversaciones.
            const senderChats = await this.prismaChatRepository.findAllByUser(
                senderId,
                undefined,
                this.presenceService,
            );
            const senderDriverChats =
                await this.prismaChatRepository.findAllByDriver(
                    senderId,
                    undefined,
                    this.presenceService,
                );
            const unread = await this.getUnreadCounts(senderId);

            sockets.forEach((socketId) => {
                this.server.to(socketId).emit('chat:message_status', {
                    chatId: payload.chatId,
                    status: 'read',
                    by: userId,
                });
                this.server.to(socketId).emit('chat:updated', senderChats);
                this.server.to(socketId).emit('userChats', senderDriverChats);
                this.server.to(socketId).emit('chat:user_unread', unread.passenger);
                this.server.to(socketId).emit('chat:driver_unread', unread.driver);
            });
        }

        // 📡 6. Emit al propio usuario
        const mySockets =
            this.presenceService.getSocketsByUserId(userId);
        const myDriverChats =
            await this.prismaChatRepository.findAllByDriver(
                userId,
                undefined,
                this.presenceService,
            );
        const myUnread = await this.getUnreadCounts(userId);

        console.log('📤 Emitiendo update al propio usuario:', mySockets);

        mySockets.forEach((socketId) => {
            this.server.to(socketId).emit('chat:updated', updatedChats);
            this.server.to(socketId).emit('userChats', myDriverChats);
            this.server.to(socketId).emit('chat:user_unread', myUnread.passenger);
            this.server.to(socketId).emit('chat:driver_unread', myUnread.driver);
        });

        console.log('✅ [chat:read] proceso completado');
    }
    // ===============================
    // 📥 GET CHATS
    // ===============================
    @SubscribeMessage('chat:get_conversations')
    async handleGetChats(client: Socket) {
        try {
            const userId =
                this.presenceService.getUserIdBySocketId(client.id);

            if (!userId) {
                return client.emit('chat:error', {
                    message: 'No autorizado',
                });
            }

            const chats =
                await this.prismaChatRepository.findAllByUser(
                    userId,
                    undefined,
                    this.presenceService,
                );

            // 🔐 sanity check (extra seguridad, aunque ya viene filtrado)
            if (!Array.isArray(chats)) {
                return client.emit('chat:error', {
                    message: 'Error obteniendo chats',
                });
            }

            // Un chat aceptado después de conectar el socket debe quedar
            // suscrito al consultar de nuevo la bandeja, sin reconectar.
            for (const chat of chats) {
                client.join(`room:${chat.id}`);
            }
            client.emit('chat:conversations', chats);
            client.emit(
                'chat:user_unread',
                await this.prismaChatRepository.countUnreadByUser(userId),
            );

        } catch (err) {
            console.error('❌ get_conversations:', err);

            client.emit('chat:error', {
                message: 'Error interno',
            });
        }
    }

    // El badge siempre usa todas las conversaciones del conductor, sin filtros de búsqueda.
    @SubscribeMessage('chat:get_driver_unread')
    async handleGetDriverUnread(client: Socket) {
        const accountId = this.presenceService.getUserIdBySocketId(client.id);
        if (!accountId) {
            return client.emit('chat:error', { message: 'No autorizado' });
        }

        client.emit(
            'chat:driver_unread',
            await this.prismaChatRepository.countUnreadByDriver(accountId),
        );
    }

    @SubscribeMessage('getDriverChats')
    async handleGetDriverChats(
        client: Socket,
        payload?: { search?: unknown },
    ) {
        const userId =
            this.presenceService.getUserIdBySocketId(client.id);

        if (!userId) {
            return client.emit('chat:error', { message: 'No autorizado' });
        }

        const search = typeof payload?.search === 'string'
            ? payload.search
            : undefined;
        const chats = await this.prismaChatRepository.findAllByDriver(
            userId,
            search,
            this.presenceService,
        );

        for (const chat of chats) {
            client.join(`room:${chat.id}`);
        }

        client.emit('userChats', chats);
        if (!search) {
            client.emit(
                'chat:driver_unread',
                await this.prismaChatRepository.countUnreadByDriver(userId),
            );
        }
    }

    // ===============================
    // 🚪 JOIN ROOM
    // ===============================
    @SubscribeMessage('chat:join_room')
    async handleJoinRoom(client: Socket, payload: { chatId: string }) {
        const userId =
            this.presenceService.getUserIdBySocketId(client.id);

        if (!userId) return;

        const isAllowed =
            await this.prismaChatRepository.isUserInChat(
                userId,
                payload.chatId,
            );

        if (!isAllowed) return;

        client.join(`room:${payload.chatId}`);
        client.emit('chat:state', {
            chatId: payload.chatId,
            ...(await this.prismaChatRepository.getChatLifecycle(payload.chatId)),
        });
    }

    // ===============================
    // 🚪 LEAVE ROOM
    // ===============================
    @SubscribeMessage('chat:leave_room')
    async handleLeaveRoom(client: Socket, payload: { chatId: string }) {
        const userId =
            this.presenceService.getUserIdBySocketId(client.id);

        if (!userId) return;

        const isAllowed =
            await this.prismaChatRepository.isUserInChat(
                userId,
                payload.chatId,
            );

        if (!isAllowed) return;

        client.leave(`room:${payload.chatId}`);
    }

    // ===============================
    // ✍️ TYPING
    // ===============================
    @SubscribeMessage('chat:typing')
    async handleTyping(client: Socket, payload: { chatId: string }) {
        const userId =
            this.presenceService.getUserIdBySocketId(client.id);
        if (!userId) return;

        const isAllowed =
            await this.prismaChatRepository.isUserInChat(
                userId,
                payload.chatId,
            );

        if (!isAllowed) return;

        client.to(`room:${payload.chatId}`).emit('chat:typing', {
            chatId: payload.chatId,
            userId,
        });
    }
    @SubscribeMessage('chat:stop_typing')
    async handleStopTyping(
        client: Socket,
        payload: { chatId: string }
    ) {
        const userId =
            this.presenceService.getUserIdBySocketId(client.id);

        if (!userId) return;

        const isAllowed =
            await this.prismaChatRepository.isUserInChat(
                userId,
                payload.chatId,
            );

        if (!isAllowed) return;

        client.to(`room:${payload.chatId}`).emit('chat:stop_typing', {
            chatId: payload.chatId,
            userId,
        });
    }
}
