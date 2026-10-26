import { Injectable } from '@nestjs/common';
import { ChatmessagesInterface } from 'src/aplication/interfaces/app/chat/chatId.interface';
import { ChatInterfaceResponse } from 'src/aplication/interfaces/app/chat/chats.interface';
import { MessageInterface } from 'src/aplication/interfaces/app/chat/messages.inerface';
import { ChatRepository } from 'src/domain/repositories/app/chat/chat.repository';
import { PrismaNotificationRepository } from '../notification/notification.repository';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaChatRepository implements ChatRepository {

  constructor(
    /* private readonly notificationRepository: PrismaNotificationRepository, */
    private readonly firebaseService: FirebaseService,
  ) { }
  async findAll(query: any): Promise<any> { }

  async findAllByUser(
    accountId: string,
    search?: string,
    presenceService?: PresenceService,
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

    const participants = await prisma.participant.findMany({
      where: {
        OR: [
          { userId: account.id },
          { driverId: account.driverProfile?.id || undefined },
        ],
      },
      include: {
        chat: {
          include: {
            messages: {
              orderBy: { createdAt: 'desc' },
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
    });

    const response = participants.map((p) => {
      const chat = p.chat;
      const lastMessage = chat.messages[0];

      const other = chat.participants.find((x) => {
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
        avatar = other.driver.avatar || '';
        phone = other.driver.user?.account?.phone || '';
        otherAccountId = other.driver.user?.account?.id ?? null;
        driverId = other.driver.user?.account?.id ?? null;
      }

      // ===============================
      // 🔢 UNREAD COUNT
      // ===============================
      const unreadCount = chat.messages.filter((msg) => {
        const isFromMe =
          msg.senderUserId === account.id ||
          msg.senderDriverId === account.driverProfile?.id;
        return !isFromMe && !msg.read;
      }).length;

      // ===============================
      // 🔥 ONLINE STATUS
      // ===============================
      const isOnline =
        presenceService?.isUserOnline(otherAccountId || '') ?? false;

      return {
        id: chat.id,
        name,
        lastMessage: lastMessage?.content ?? 'Sin mensajes',
        time: lastMessage?.createdAt?.toISOString() ?? '',
        unread: unreadCount,
        avatar,
        phone,
        online: isOnline,
        driverId,
        userId,
      };
    });

    if (search) {
      const lower = search.toLowerCase();
      return response.filter((c) =>
        c.name.toLowerCase().includes(lower),
      );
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
        OR: [
          { userId: account.id },
          { driverId: account.driverProfile?.id || undefined },
        ],
      },
      select: { chatId: true },
    });

    const chatIds = myParticipants.map((p) => p.chatId);
    if (!chatIds.length) return [];

    // Buscar todos los otros participantes en esos chats
    const others = await prisma.participant.findMany({
      where: {
        chatId: { in: chatIds },
        NOT: {
          OR: [
            { userId: account.id },
            { driverId: account.driverProfile?.id || undefined },
          ],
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
  async findAllByDriver(driverId: string, search?: string, presenceService?: PresenceService,) {
    /*  const account = await prisma.user.findFirst({
       where: { account_id: driverId },
       select: { id: true, driverProfile: { select: { id: true } } },
     });
 
     if (!account) return [];
 
     const chats = await prisma.driverProfile.findMany({
       where: { id: account.driverProfile?.id },
       select: {
         chatsAsDriver: {
           select: {
             id: true,
             driver: {
               select: {
                 id: true,
                 alias: true,
                 avatar: true,
                 user: {
                   select: {
                     first_name: true,
                     last_name: true,
                     avatar: true,
                     account: {
                       select: {
                         id: true,
                       },
                     },
                   },
                 },
               },
             },
             user: {
               select: {
                 id: true,
                 first_name: true,
                 last_name: true,
                 avatar: true,
                 account: {
                   select: {
                     id: true,
                     phone: true,
                   },
                 },
               },
             },
             messages: {
               orderBy: { createdAt: 'desc' },
               select: {
                 id: true,
                 content: true,
                 createdAt: true,
                 read: true,
                 senderUser: {
                   select: {
                     id: true,
                   },
                 },
               },
             },
           },
         },
       },
     });
 
     
     let response: ChatInterfaceResponse[] =
       chats[0]?.chatsAsDriver.map((chat) => {
         const passengerUser = chat.user;
         const lastMessage = chat.messages[0];
         const unreadCount = chat.messages.filter(
           (m) => !m.read && m.senderUser,
         ).length;
 
         const passengerId = passengerUser?.account?.id;
         const isOnline =
           presenceService?.isUserOnline(passengerId) ?? false;
         return {
           id: chat.id,
           name: passengerUser
             ? `${passengerUser.first_name} ${passengerUser.last_name}`
             : 'Desconocido',
           position: undefined,
           lastMessage: lastMessage?.content ?? 'Sin Mensajes',
           time: lastMessage?.createdAt.toISOString() ?? '',
           unread: unreadCount,
           avatar: passengerUser?.avatar ?? '',
           driverId: chat.driver?.user.account.id,
           passengerId: chat.user.account.id,
           phone: passengerUser.account.phone,
           online: isOnline,
         };
       }) ?? [];
 
    
     if (search) {
       const lowerSearch = search.toLowerCase();
       response = response.filter((chat) => {
         const name = chat.name.toLowerCase();
         return name.includes(lowerSearch);
       });
     }
  */
    return;
  }

  async createChat(reservationId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { id: reservationId },
      select: {
        id: true,
        passenger: {
          select: {
            id: true,
          },
        },
        trip: {
          select: {
            id: true,
            driverId: true,
          },
        },
      },
    });

    // Verificamos si ya existe la conversación
    const existing = await prisma.chat.findFirst({
      where: {
        participants: {
          some: {
            userId: reservation?.passenger?.id,
            driverId: reservation?.trip?.driverId,
          }
        }

      },
    });
    if (existing) return existing;
    return prisma.message.create({
      data: {
        chatId: "conversationId",
        content: "message",       // 🔥 obligatorio
        senderType: "DRIVER" /* ? 'DRIVER' : 'USER' */,
        senderUserId: reservation?.passenger?.id ?? null,
        senderDriverId: reservation?.trip?.driverId ?? null,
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

    return participants.map((p) => {
      if (p.user?.account_id) return p.user.account_id;
      if (p.driver?.user?.account_id) return p.driver.user.account_id;
      return null;
    }).filter(Boolean) as string[];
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

    // 🔒 VALIDACIÓN REAL (🔥 AQUÍ ESTÁ LA CLAVE)
    const isAllowed = await this.isUserInChat(
      senderAccountId,
      data.chatId,
    );

    if (!isAllowed) {
      throw new Error('No autorizado para este chat');
    }

    // 🔥 detectar tipo sender
    const isDriver = !!account.driverProfile?.id;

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

      const token = await this.getActiveTokenForAccount(receiverAccountId);
      if (!token) continue;

      const link = `app://chat/${data.chatId}`;

      await this.firebaseService.sendNotificationToDevice(token, {
        notification: {
          title: `${account.first_name} ${account.last_name}`,
          body: data.content,
        },
        data: {
          chatId: data.chatId,
          senderType: isDriver ? 'DRIVER' : 'USER',
          avatar: account.avatar || '',
          link,
        },
      });
    }

    return createdMessage;
  }

  // 🔎 helper para obtener token activo de una cuenta
  private async getActiveTokenForAccount(
    accountId: string,
  ): Promise<string | null> {
    const session = await prisma.session.findFirst({
      where: {
        account_id: accountId,
        is_active: true,
        token: { not: null },
      },
      select: { token: true },
    });

    return session?.token ?? null;
  }

  // 🔎 helper para obtener tokens activos de un usuario

  async myMessages(userId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: userId },
    });

    if (!account) {
      throw new Error('Usuario no encontrado');
    }

    const chatsUser = await prisma.chat.findFirst({
      where: { id: data.conversationId },
      select: {
        messages: {
          select: {
            id: true,
            senderType: true,
            receiverType: true,
            content: true,
            read: true,
            createdAt: true,
            receiverDriver: { select: { id: true } },
            receiverUser: { select: { id: true } },
          },
        },
      },
    });

    // Separar mensajes enviados y recibidos
    const sentMessages = chatsUser?.messages.filter(
      (msg) => msg.senderType === 'USER' && msg.receiverType === 'DRIVER',
    );

    const receivedMessages = chatsUser?.messages.filter(
      (msg) => msg.senderType === 'DRIVER' && msg.receiverType === 'USER',
    );

    return {
      sentMessages,
      receivedMessages,
    };
  }

  async myMessagesDriver(driverId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: driverId },
    });

    if (!account) {
      throw new Error('Conductor no encontrado');
    }

    const chatsDriver = await prisma.chat.findFirst({
      where: { id: data.conversationId },
      select: {
        messages: {
          select: {
            id: true,
            senderType: true,
            receiverType: true,
            content: true,
            read: true,
            createdAt: true,
            receiverDriver: { select: { id: true } },
            receiverUser: { select: { id: true } },
          },
        },
      },
    });

    if (!chatsDriver) {
      throw new Error('Conversación no encontrada');
    }

    // Para el driver:
    const sentMessages = chatsDriver.messages.filter(
      (msg) => msg.senderType === 'DRIVER' && msg.receiverType === 'USER',
    );

    const receivedMessages = chatsDriver.messages.filter(
      (msg) => msg.senderType === 'USER' && msg.receiverType === 'DRIVER',
    );

    return {
      sentMessages,
      receivedMessages,
    };
  }

  async markMessagesAsRead(userId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: userId },
    });

    if (!account) {
      throw new Error('Usuario no encontrado');
    }

    const chatsUser = await prisma.chat.findFirst({
      where: { id: data.conversationId, userId: account.id },
    });

    if (!chatsUser) {
      throw new Error('Usuario no encontrado');
    }

    // Actualizamos todos los mensajes de este usuario a read = 1
    const updatedMessages = await prisma.message.updateMany({
      where: {
        receiverType: 'USER',
        receiverUserId: account.id,
        read: false,
        conversationId: data.conversationId,
      },
      data: {
        read: true,
      },
    });

    return updatedMessages;
  }
  async markMessagesAsReadDriver(userId: string, data: ChatmessagesInterface) {
    const account = await prisma.user.findFirst({
      where: { account_id: userId },
      select: {
        driverProfile: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!account) {
      throw new Error('Usuario no encontrado');
    }

    const chatsUser = await prisma.chat.findFirst({
      where: { id: data.conversationId, driverId: account.driverProfile?.id },
    });

    if (!chatsUser) {
      throw new Error('Usuario no encontrado');
    }

    // Actualizamos todos los mensajes de este usuario a read = 1
    const updatedMessages = await prisma.message.updateMany({
      where: {
        receiverType: 'DRIVER',
        receiverDriverId: account.driverProfile?.id,
        read: false,
        conversationId: data.conversationId,
      },
      data: {
        read: true,
      },
    });

    return updatedMessages;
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

    const senderUserId = account.id;
    const senderDriverId = account.driverProfile?.id;

    console.log(
      'Marcar como leído chatId:',
      chatId,
      'accountId:',
      accountId,
      'senderUserId:',
      senderUserId,
      'senderDriverId:',
      senderDriverId,
    );

    // 🔥 FIX: lógica positiva en vez de NOT OR
    const messages = await prisma.message.findMany({
      where: {
        chatId,
        read: false,
        AND: [
          {
            OR: [
              { senderUserId: { not: senderUserId } },
              { senderUserId: null }, // importante FIX
            ],
          },
          ...(senderDriverId
            ? [
              {
                OR: [
                  { senderDriverId: { not: senderDriverId } },
                  { senderDriverId: null },
                ],
              },
            ]
            : []),
        ],
      },
    });

    console.log('📨 Mensajes a marcar:', messages.length);

    if (messages.length === 0) return [];

    await prisma.message.updateMany({
      where: {
        id: { in: messages.map((m) => m.id) },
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
        OR: [
          { userId: account.id },
          { driverId: account.driverProfile?.id || undefined },
        ],
      },
    });

    return !!participant;
  }



  async getMessages(
    chatId: string,
    accountId: string,
    page: number = 1,
    limit: number = 30,
  ) {
    // 🔐 Validar acceso
    const isAllowed = await this.isUserInChat(accountId, chatId);
    if (!isAllowed) throw new Error('No autorizado');

    const skip = (page - 1) * limit;

    const messages = await prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: 'desc' }, // más recientes primero
      skip,
      take: limit,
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
    return messages.reverse().map((msg) => {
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
