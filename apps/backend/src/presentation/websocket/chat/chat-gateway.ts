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

            // 4. Emitir al contacto sus chats actualizados
            sockets.forEach((socketId) => {
                this.server.to(socketId).emit('chat:updated', updatedChats);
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

                sockets.forEach((socketId) => {
                    this.server.to(socketId).emit('chat:updated', updatedChats);
                });
            }

        } catch (err: any) {
            console.error('❌ send_message:', err.message);
            client.emit('chat:error', { message: 'Error al enviar mensaje' });
        }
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
        senderIds.forEach((senderId) => {
            const sockets =
                this.presenceService.getSocketsByUserId(senderId);

            console.log(`📤 Emitiendo a sender ${senderId}`, sockets);

            sockets.forEach((socketId) => {
                console.log('➡️ Emit a socket:', socketId);

                this.server.to(socketId).emit('chat:message_status', {
                    chatId: payload.chatId,
                    status: 'read',
                    by: userId,
                });

                this.server.to(socketId).emit('chat:updated', updatedChats);
            });
        });

        // 📡 6. Emit al propio usuario
        const mySockets =
            this.presenceService.getSocketsByUserId(userId);

        console.log('📤 Emitiendo update al propio usuario:', mySockets);

        mySockets.forEach((socketId) => {
            this.server.to(socketId).emit('chat:updated', updatedChats);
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

            client.emit('chat:conversations', chats);

        } catch (err) {
            console.error('❌ get_conversations:', err);

            client.emit('chat:error', {
                message: 'Error interno',
            });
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
            userId,
        });
    }
}