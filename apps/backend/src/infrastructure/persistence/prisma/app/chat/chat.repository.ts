import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContextType, ConversationType, ReservationStatus } from 'generated/prisma/client';
import { ChatmessagesInterface } from 'src/aplication/interfaces/app/chat/chatId.interface';
import { ChatInterfaceResponse } from 'src/aplication/interfaces/app/chat/chats.interface';
import { MessageInterface } from 'src/aplication/interfaces/app/chat/messages.inerface';
import { ChatRepository } from 'src/domain/repositories/app/chat/chat.repository';
import { PrismaNotificationRepository } from '../notification/notification.repository';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { ObjectStorageService } from 'src/infrastructure/object-storage/object-storage.service';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaChatRepository implements ChatRepository {
  static readonly CLOSED_CHAT_MESSAGE = 'Este chat ha finalizado debido a que el viaje concluyó';

  constructor(
    /* private readonly notificationRepository: PrismaNotificationRepository, */
    private readonly firebaseService: FirebaseService,
    private readonly objectStorage: ObjectStorageService,
  ) {}
  async findAll(query: any): Promise<any> {}

  async countUnreadByUser(accountId: string): Promise<number> {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: { id: true, driverProfile: { select: { id: true } } },
    });
    if (!account) return 0;

    return prisma.message.count({
      where: {
        read: false,
        chat: { participants: { some: { userId: account.id } } },
        senderUserId: null,
        ...(account.driverProfile?.id ? { senderDriverId: { not: account.driverProfile.id } } : {}),
      },
    });
  }

  async countUnreadByDriver(accountId: string): Promise<number> {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: { driverProfile: { select: { id: true } } },
    });
    const driverId = account?.driverProfile?.id;
    if (!driverId) return 0;

    return prisma.message.count({
      where: {
        read: false,
        chat: { participants: { some: { driverId } } },
        OR: [{ senderDriverId: null }, { senderDriverId: { not: driverId } }],
      },
    });
  }

  async findAllByUser(
    accountId: string,
    search?: string,
    presenceService?: PresenceService,
    page: number = 1,
    limit: number = 10,
  ): Promise<any[]> {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        account_id: true,
        driverProfile: { select: { id: true } },
      },
    });

    if (!account) return [];

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(10, Math.max(1, limit));

    const participants = await prisma.participant.findMany({
      where: {
        OR: [{ userId: account.id }, { driverId: account.driverProfile?.id || undefined }],
      },
      include: {
        chat: {
          include: {
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: {
                id: true,
                content: true,
                createdAt: true,
                read: true,
                senderUserId: true,
                senderDriverId: true,
              },
            },
            participants: {
              include: {
                user: {
                  select: {
                    first_name: true,
                    last_name: true,
                    avatar: true,
                    account_id: true,
                    account: {
                      select: {
                        id: true,
                        phone: true,
                      },
                    },
                  },
                },
                driver: {
                  select: {
                    alias: true,
                    avatar: true,
                    user: {
                      select: {
                        first_name: true,
                        last_name: true,
                        avatar: true,
                        account_id: true,
                        account: {
                          select: {
                            id: true,
                            phone: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { chat: { updatedAt: 'desc' } },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    const response = await Promise.all(
      participants.map(async p => {
        const chat = p.chat;
        const lastMessage = chat.messages[0];

        const other = chat.participants.find(x => {
          const isMeUser = x.userId === account.id;
          const isMeDriver = x.driverId === account.driverProfile?.id;
          return !isMeUser && !isMeDriver;
        });

        let name = 'Chat';
        let avatar = '';
        let phone = '';
        let otherAccountId: string | null = null;
        let driverId: string | null = null;
        let userId: string | null = null;

        // ===============================
        // 🔥 USER
        // ===============================
        if (other?.user) {
          name = `${other.user.first_name} ${other.user.last_name}`;
          avatar = other.user.avatar || '';
          phone = other.user.account?.phone || '';
          otherAccountId = other.user.account?.id ?? null;
          userId = other.user.account?.id ?? null;
        }

        // ===============================
        // 🔥 DRIVER
        // ===============================
        if (other?.driver) {
          name = other.driver.alias || 'Driver';
          avatar = other.driver.avatar || other.driver.user?.avatar || '';
          phone = other.driver.user?.account?.phone || '';
          otherAccountId = other.driver.user?.account?.id ?? null;
          driverId = other.driver.user?.account?.id ?? null;
        }

        // ===============================
        // 🔢 UNREAD COUNT
        // ===============================
        const unreadCount = await prisma.message.count({
          where: {
            chatId: chat.id,
            read: false,
            ...(p.userId === account.id
              ? {
                  senderUserId: null,
                  ...(account.driverProfile?.id
                    ? { senderDriverId: { not: account.driverProfile.id } }
                    : {}),
                }
              : {
                  OR: [
                    { senderDriverId: null },
                    { senderDriverId: { not: account.driverProfile!.id } },
                  ],
                }),
          },
        });

        const lastMessageIsMine = Boolean(
          lastMessage &&
          (lastMessage.senderUserId === account.id ||
            lastMessage.senderDriverId === account.driverProfile?.id),
        );

        // ===============================
        // 🔥 ONLINE STATUS
        // ===============================
        const isOnline = presenceService?.isUserOnline(otherAccountId || '') ?? false;
        const lifecycle = await this.getChatLifecycle(chat.id);

        return {
          id: chat.id,
          name,
          lastMessage: lastMessage?.content ?? 'Sin mensajes',
          time: lastMessage?.createdAt?.toISOString() ?? '',
          unread: unreadCount,
          lastMessageIsMine,
          lastMessageRead: lastMessage?.read ?? false,
          avatar: await this.resolveAvatar(avatar),
          phone,
          online: isOnline,
          driverId,
          userId,
          ...lifecycle,
        };
      }),
    );

    if (search) {
      const lower = search.toLowerCase();
      return response.filter(c => c.name.toLowerCase().includes(lower));
    }

    return response;
  }
  // Retorna los account IDs de todos los contactos del usuario
  async getContactAccountIds(accountId: string): Promise<string[]> {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: { select: { id: true } },
      },
    });

    if (!account) return [];

    // Buscar todos los chats donde participa
    const myParticipants = await prisma.participant.findMany({
      where: {
        OR: [{ userId: account.id }, { driverId: account.driverProfile?.id || undefined }],
      },
      select: { chatId: true },
    });

    const chatIds = myParticipants.map(p => p.chatId);
    if (!chatIds.length) return [];

    // Buscar todos los otros participantes en esos chats
    const others = await prisma.participant.findMany({
      where: {
        chatId: { in: chatIds },
        NOT: {
          OR: [{ userId: account.id }, { driverId: account.driverProfile?.id || undefined }],
        },
      },
      include: {
        user: {
          select: {
            account: { select: { id: true } }, // ✅ Account.id = JWT id
          },
        },
        driver: {
          select: {
            user: {
              select: {
                account: { select: { id: true } }, // ✅ Account.id = JWT id
              },
            },
          },
        },
      },
    });

    // Extraer account IDs únicos
    const accountIds = new Set<string>();

    for (const p of others) {
      if (p.user?.account?.id) accountIds.add(p.user.account.id);
      if (p.driver?.user?.account?.id) accountIds.add(p.driver.user.account.id);
    }

    return Array.from(accountIds);
  }
  async findAllByDriver(
    driverAccountId: string,
    search?: string,
    presenceService?: PresenceService,
    page: number = 1,
    limit: number = 10,
  ): Promise<any[]> {
    const account = await prisma.user.findFirst({
      where: { account_id: driverAccountId },
      select: {
        id: true,
        account_id: true,
        driverProfile: { select: { id: true } },
      },
    });

    const driverProfileId = account?.driverProfile?.id;
    if (!account || !driverProfileId) return [];

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(10, Math.max(1, limit));

    const participants = await prisma.participant.findMany({
      where: { driverId: driverProfileId },
      include: {
        chat: {
          include: {
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: {
                id: true,
                content: true,
                createdAt: true,
                read: true,
                senderUserId: true,
                senderDriverId: true,
              },
            },
            participants: {
              include: {
                user: {
                  select: {
                    first_name: true,
                    last_name: true,
                    avatar: true,
                    account_id: true,
                    account: {
                      select: {
                        id: true,
                        phone: true,
                      },
                    },
                  },
                },
                driver: {
                  select: {
                    alias: true,
                    avatar: true,
                    user: {
                      select: {
                        first_name: true,
                        last_name: true,
                        avatar: true,
                        account_id: true,
                        account: {
                          select: {
                            id: true,
                            phone: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { chat: { updatedAt: 'desc' } },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    const response = await Promise.all(
      participants.map(async participant => {
        const chat = participant.chat;
        const lastMessage = chat.messages[0];
        const other = chat.participants.find(item => item.id !== participant.id);

        let name = 'Chat';
        let avatar = '';
        let phone = '';
        let otherAccountId: string | null = null;
        let passengerId: string | null = null;

        if (other?.user) {
          name = `${other.user.first_name} ${other.user.last_name}`;
          avatar = other.user.avatar || '';
          phone = other.user.account?.phone || '';
          otherAccountId = other.user.account?.id ?? null;
          passengerId = other.user.account?.id ?? null;
        } else if (other?.driver) {
          name = other.driver.alias || 'Driver';
          avatar = other.driver.avatar || other.driver.user?.avatar || '';
          phone = other.driver.user?.account?.phone || '';
          otherAccountId = other.driver.user?.account?.id ?? null;
        }

        const unreadCount = await prisma.message.count({
          where: {
            chatId: chat.id,
            read: false,
            OR: [{ senderDriverId: null }, { senderDriverId: { not: driverProfileId } }],
          },
        });

        const online = presenceService?.isUserOnline(otherAccountId || '') ? 'online' : 'offline';
        const lifecycle = await this.getChatLifecycle(chat.id);

        return {
          id: chat.id,
          name,
          lastMessage: lastMessage?.content ?? 'Sin mensajes',
          time: lastMessage?.createdAt?.toISOString() ?? '',
          unread: unreadCount,
          lastMessageIsMine: lastMessage?.senderDriverId === driverProfileId,
          lastMessageRead: lastMessage?.read ?? false,
          avatar: await this.resolveAvatar(avatar),
          phone,
          online,
          driverId: account.account_id,
          userId: passengerId,
          passengerId,
          ...lifecycle,
        };
      }),
    );

    if (search) {
      const lower = search.toLowerCase();
      return response.filter(chat => chat.name.toLowerCase().includes(lower));
    }

    return response;
  }

  private async resolveAvatar(value: string): Promise<string> {
    if (!value) return '';
    return this.objectStorage.resolveLocator(value);
  }

  async getChatLifecycle(chatId: string): Promise<{
    canWrite: boolean;
    closedMessage: string | null;
  }> {
    const chat = await prisma.chat.findFirst({
      where: { id: chatId },
      select: { contextType: true, contextId: true },
    });

    if (!chat?.contextId) {
      return { canWrite: true, closedMessage: null };
    }

    let closed = false;
    if (chat.contextType === ContextType.RESERVATION) {
      const reservation = await prisma.reservation.findUnique({
        where: { id: chat.contextId },
        select: {
          status: true,
          used: true,
          rideStatus: true,
          trip: { select: { status: true } },
        },
      });
      closed = Boolean(
        reservation &&
        (reservation.trip?.status === 'Completed' ||
          reservation.trip?.status === 'Canceled' ||
          reservation.rideStatus === 'DROPPED_OFF' ||
          reservation.used === 'COMPLETED' ||
          reservation.used === 'CANCELED' ||
          reservation.used === 'REJECTED' ||
          reservation.status === 'DENIED' ||
          reservation.status === 'REJECTED'),
      );
    } else if (chat.contextType === ContextType.TRIP) {
      const trip = await prisma.trip.findUnique({
        where: { id: chat.contextId },
        select: { status: true },
      });
      closed = trip?.status === 'Completed' || trip?.status === 'Canceled';
    }

    return {
      canWrite: !closed,
      closedMessage: closed ? PrismaChatRepository.CLOSED_CHAT_MESSAGE : null,
    };
  }
  // Un chat directo por reserva aceptada de conductor. No interviene en ReservationBus.
  async createChat(reservationId: string, accountId?: string) {
    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
      select: {
        id: true,
        status: true,
        passenger: { select: { id: true, account_id: true } },
        trip: {
          select: {
            driverId: true,
            driver: { select: { user: { select: { account_id: true } } } },
          },
        },
      },
    });

    if (!reservation?.passenger || !reservation.trip) {
      throw new NotFoundException('Reserva de conductor no encontrada');
    }

    // La ruta HTTP exige ser pasajero o conductor de esta reserva.
    // El caso de uso interno, invocado tras aceptar, no necesita cuenta.
    if (
      accountId &&
      accountId !== reservation.passenger.account_id &&
      accountId !== reservation.trip.driver.user.account_id
    ) {
      throw new ForbiddenException('No perteneces a esta reserva');
    }

    if (reservation.status !== ReservationStatus.ACCEPTED) {
      throw new ConflictException('La reserva todavía no ha sido aceptada');
    }

    const existing = await prisma.chat.findFirst({
      where: {
        contextType: ContextType.RESERVATION,
        contextId: reservation.id,
      },
    });
    if (existing) return existing;

    // Creación atómica de chat y participantes. Nunca crea mensajes ficticios.
    return prisma.chat.create({
      data: {
        conversationType: ConversationType.DIRECT,
        contextType: ContextType.RESERVATION,
        contextId: reservation.id,
        participants: {
          create: [{ userId: reservation.passenger.id }, { driverId: reservation.trip.driverId }],
        },
      },
    });
  }
  async getParticipants(chatId: string, accountId: string): Promise<string[]> {
    const isAllowed = await this.isUserInChat(accountId, chatId);
    if (!isAllowed) return [];

    const participants = await prisma.participant.findMany({
      where: { chatId },
      include: {
        user: { select: { account_id: true } },
        driver: {
          select: {
            user: { select: { account_id: true } },
          },
        },
      },
    });

    return participants
      .map(p => {
        if (p.user?.account_id) return p.user.account_id;
        if (p.driver?.user?.account_id) return p.driver.user.account_id;
        return null;
      })
      .filter(Boolean) as string[];
  }
  async sendMessage(senderAccountId: string, data: { chatId: string; content: string }) {
    // 🔥 obtener usuario + driver
    const account = await prisma.user.findFirst({
      where: { account_id: senderAccountId },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        avatar: true,
        account_id: true,
        driverProfile: { select: { id: true } },
      },
    });

    if (!account) {
      throw new Error('Usuario no encontrado');
    }

    // El rol del remitente se obtiene del Participant de este chat. Tener un
    // perfil de conductor no implica que la cuenta escriba como conductor.
    const senderParticipant = await prisma.participant.findFirst({
      where: {
        chatId: data.chatId,
        OR: [{ userId: account.id }, { driverId: account.driverProfile?.id || undefined }],
      },
      select: { userId: true, driverId: true },
    });

    if (!senderParticipant) {
      throw new Error('No autorizado para este chat');
    }

    const lifecycle = await this.getChatLifecycle(data.chatId);
    if (!lifecycle.canWrite) {
      throw new ForbiddenException(lifecycle.closedMessage!);
    }

    const isDriver = Boolean(
      senderParticipant.driverId && senderParticipant.driverId === account.driverProfile?.id,
    );

    // 🔥 crear mensaje
    const createdMessage = await prisma.message.create({
      data: {
        chatId: data.chatId,
        content: data.content,
        senderType: isDriver ? 'DRIVER' : 'USER',
        senderDriverId: isDriver ? account.driverProfile!.id : null,
        senderUserId: !isDriver ? account.id : null,
      },
    });

    // 🔥 obtener participantes
    const participants = await prisma.participant.findMany({
      where: { chatId: data.chatId },
      include: {
        user: { select: { account_id: true } },
        driver: {
          select: {
            user: { select: { account_id: true } },
          },
        },
      },
    });

    // 🔔 notificaciones
    for (const p of participants) {
      let receiverAccountId: string | null = null;

      if (p.user?.account_id) {
        receiverAccountId = p.user.account_id;
      }

      if (p.driver?.user?.account_id) {
        receiverAccountId = p.driver.user.account_id;
      }

      if (!receiverAccountId || receiverAccountId === senderAccountId) continue;

      const tokens = await this.getActiveTokensForAccount(receiverAccountId);
      if (!tokens.length) continue;

      const senderName = `${account.first_name} ${account.last_name}`.trim();
      const avatar = await this.resolveAvatar(account.avatar || '');

      for (const token of tokens) {
        await this.firebaseService.sendNotificationToDevice(token, {
          data: {
            type: 'chat',
            chatId: data.chatId,
            senderType: isDriver ? 'DRIVER' : 'USER',
            senderAccountId: account.account_id,
            senderName: senderName || 'Usuario',
            avatar,
            message: data.content,
          },
          android: { priority: 'high' },
        });
      }
    }

    return createdMessage;
  }

  // 🔎 helper para obtener token activo de una cuenta
  private async getActiveTokensForAccount(accountId: string): Promise<string[]> {
    const user = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        fcmTokens: {
          orderBy: { createdAt: 'desc' },
          select: { token: true },
        },
      },
    });
    const registeredTokens = Array.from(
      new Set((user?.fcmTokens ?? []).map(item => item.token).filter(Boolean)),
    );
    if (registeredTokens.length) return registeredTokens;

    const session = await prisma.session.findFirst({
      where: {
        account_id: accountId,
        is_active: true,
        token: { not: null },
      },
      select: { token: true },
    });

    return session?.token ? [session.token] : [];
  }

  // 🔎 helper para obtener tokens activos de un usuario

  async myMessages(userId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: userId },
      select: { id: true },
    });

    if (!account) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // La conversación solo se consulta si la cuenta participa como usuario.
    const chat = await prisma.chat.findFirst({
      where: {
        id: data.conversationId,
        participants: { some: { userId: account.id } },
      },
      select: {
        participants: {
          select: { userId: true, driverId: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            senderType: true,
            senderUserId: true,
            senderDriverId: true,
            content: true,
            read: true,
            delivered: true,
            createdAt: true,
          },
        },
      },
    });

    if (!chat) {
      throw new NotFoundException('Conversación no encontrada');
    }

    const receiverDriverId =
      chat.participants.find(participant => participant.driverId)?.driverId ?? null;
    const mapMessage = (message: (typeof chat.messages)[number]) => {
      const isMine = message.senderUserId === account.id;
      return {
        ...message,
        receiverType: isMine ? 'DRIVER' : 'USER',
        receiverDriver: isMine && receiverDriverId ? { id: receiverDriverId } : null,
        receiverUser: !isMine ? { id: account.id } : null,
      };
    };

    return {
      sentMessages: chat.messages
        .filter(message => message.senderUserId === account.id)
        .map(mapMessage),
      receivedMessages: chat.messages
        .filter(message => message.senderUserId !== account.id)
        .map(mapMessage),
    };
  }

  async myMessagesDriver(driverAccountId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: driverAccountId },
      select: {
        driverProfile: { select: { id: true } },
      },
    });

    const driverProfileId = account?.driverProfile?.id;
    if (!account || !driverProfileId) {
      throw new NotFoundException('Perfil de conductor no encontrado');
    }

    // La conversación solo se consulta si la cuenta participa como conductor.
    const chat = await prisma.chat.findFirst({
      where: {
        id: data.conversationId,
        participants: { some: { driverId: driverProfileId } },
      },
      select: {
        participants: {
          select: { userId: true, driverId: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            senderType: true,
            senderUserId: true,
            senderDriverId: true,
            content: true,
            read: true,
            delivered: true,
            createdAt: true,
          },
        },
      },
    });

    if (!chat) {
      throw new NotFoundException('Conversación no encontrada');
    }

    const receiverUserId =
      chat.participants.find(participant => participant.userId)?.userId ?? null;
    const mapMessage = (message: (typeof chat.messages)[number]) => {
      const isMine = message.senderDriverId === driverProfileId;
      return {
        ...message,
        receiverType: isMine ? 'USER' : 'DRIVER',
        receiverDriver: !isMine ? { id: driverProfileId } : null,
        receiverUser: isMine && receiverUserId ? { id: receiverUserId } : null,
      };
    };

    return {
      sentMessages: chat.messages
        .filter(message => message.senderDriverId === driverProfileId)
        .map(mapMessage),
      receivedMessages: chat.messages
        .filter(message => message.senderDriverId !== driverProfileId)
        .map(mapMessage),
    };
  }

  async markMessagesAsRead(userId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: userId },
      select: { id: true },
    });

    if (!account) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Validar pertenencia antes de modificar mensajes.
    const chat = await prisma.chat.findFirst({
      where: {
        id: data.conversationId,
        participants: { some: { userId: account.id } },
      },
      select: { id: true },
    });

    if (!chat) {
      throw new NotFoundException('Conversación no encontrada');
    }

    return prisma.message.updateMany({
      where: {
        chatId: chat.id,
        read: false,
        OR: [{ senderUserId: { not: account.id } }, { senderUserId: null }],
      },
      data: { read: true },
    });
  }

  async markMessagesAsReadDriver(driverAccountId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: driverAccountId },
      select: {
        driverProfile: { select: { id: true } },
      },
    });

    const driverProfileId = account?.driverProfile?.id;
    if (!account || !driverProfileId) {
      throw new NotFoundException('Perfil de conductor no encontrado');
    }

    // Validar pertenencia usando el ID del perfil de conductor.
    const chat = await prisma.chat.findFirst({
      where: {
        id: data.conversationId,
        participants: { some: { driverId: driverProfileId } },
      },
      select: { id: true },
    });

    if (!chat) {
      throw new NotFoundException('Conversación no encontrada');
    }

    return prisma.message.updateMany({
      where: {
        chatId: chat.id,
        read: false,
        OR: [{ senderDriverId: { not: driverProfileId } }, { senderDriverId: null }],
      },
      data: { read: true },
    });
  }

  async markAsDelivered(messageId: string, userId: string) {
    const msg = await prisma.message.findUnique({ where: { id: messageId } });

    if (!msg) return null;

    const isAllowed = await this.isUserInChat(userId, msg.chatId);

    if (!isAllowed) {
      throw new Error('No autorizado');
    }

    return prisma.message.update({
      where: { id: messageId },
      data: { delivered: true },
    });
  }
  async markChatAsRead(chatId: string, accountId: string) {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: { select: { id: true } },
      },
    });

    if (!account) return [];

    const participant = await prisma.participant.findFirst({
      where: {
        chatId,
        OR: [{ userId: account.id }, { driverId: account.driverProfile?.id || undefined }],
      },
      select: { userId: true, driverId: true },
    });
    if (!participant) {
      throw new ForbiddenException('No perteneces a este chat');
    }

    const readsAsUser = participant.userId === account.id;
    const messages = await prisma.message.findMany({
      where: {
        chatId,
        read: false,
        ...(readsAsUser
          ? {
              senderUserId: null,
              ...(account.driverProfile?.id
                ? { senderDriverId: { not: account.driverProfile.id } }
                : {}),
            }
          : {
              OR: [
                { senderDriverId: null },
                { senderDriverId: { not: account.driverProfile!.id } },
              ],
            }),
      },
    });

    if (messages.length === 0) return [];

    await prisma.message.updateMany({
      where: {
        id: { in: messages.map(m => m.id) },
      },
      data: {
        read: true,
      },
    });

    return messages;
  }
  async isUserInChat(accountId: string, chatId: string): Promise<boolean> {
    const account = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        id: true,
        driverProfile: { select: { id: true } },
      },
    });

    if (!account) return false;

    const participant = await prisma.participant.findFirst({
      where: {
        chatId,
        OR: [{ userId: account.id }, { driverId: account.driverProfile?.id || undefined }],
      },
    });

    return !!participant;
  }

  async getMessages(chatId: string, accountId: string, page: number = 1, limit: number = 20) {
    // 🔐 Validar acceso
    const isAllowed = await this.isUserInChat(accountId, chatId);
    if (!isAllowed) throw new Error('No autorizado');

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(20, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const messages = await prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: 'desc' }, // más recientes primero
      skip,
      take: safeLimit,
      select: {
        id: true,
        content: true,
        senderType: true,
        read: true,
        delivered: true,
        createdAt: true,
        senderUserId: true,
        senderDriverId: true,
        senderUser: {
          select: {
            first_name: true,
            last_name: true,
            avatar: true,
            account: { select: { id: true } }, // Account.id = JWT id
          },
        },
        senderDriver: {
          select: {
            alias: true,
            avatar: true,
            user: {
              select: {
                account: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    // Normalizar para el frontend
    return messages.reverse().map(msg => {
      let senderId: string | null = null;
      let senderName = '';
      let senderAvatar = '';

      if (msg.senderUser) {
        senderId = msg.senderUser.account?.id ?? null;
        senderName = `${msg.senderUser.first_name} ${msg.senderUser.last_name}`;
        senderAvatar = msg.senderUser.avatar || '';
      }

      if (msg.senderDriver) {
        senderId = msg.senderDriver.user?.account?.id ?? null;
        senderName = msg.senderDriver.alias || '';
        senderAvatar = msg.senderDriver.avatar || '';
      }

      return {
        id: msg.id,
        chatId,
        content: msg.content,
        senderType: msg.senderType,
        senderId,
        senderName,
        senderAvatar,
        read: msg.read,
        delivered: msg.delivered,
        createdAt: msg.createdAt.toISOString(),
        // para que el frontend sepa si el mensaje es mío
        isMine: senderId === accountId,
      };
    });
  }
}
