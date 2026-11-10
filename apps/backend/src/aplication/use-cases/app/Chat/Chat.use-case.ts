import { Injectable } from '@nestjs/common';
import { ChatmessagesInterface } from 'src/aplication/interfaces/app/chat/chatId.interface';
import { MessageInterface } from 'src/aplication/interfaces/app/chat/messages.inerface';
import { PrismaChatRepository } from 'src/infrastructure/persistence/prisma/app/chat/chat.repository';
@Injectable()
export class ChatUseCase {
  constructor(private readonly chatRepository: PrismaChatRepository) { }

  async getChatsByUser(userId: string, search?: string, page = 1, limit = 10) {
    return this.chatRepository.findAllByUser(
      userId,
      search,
      undefined,
      page,
      limit,
    );
  }

  async getChatsByDriver(driverId: string, search?: string, page = 1, limit = 10) {
    return this.chatRepository.findAllByDriver(
      driverId,
      search,
      undefined,
      page,
      limit,
    );
  }

  async createChat(reservationId: string, accountId?: string) {
    return this.chatRepository.createChat(reservationId, accountId);
  }

  async sendMessage(userId: string, data: MessageInterface) {
    return this.chatRepository.sendMessage(userId, data);
  }
  async myMessages(userId: string, data: ChatmessagesInterface) {
    return this.chatRepository.myMessages(userId, data);
  }


  async myMessagesDriver(userId: string, data: ChatmessagesInterface) {
    return this.chatRepository.myMessagesDriver(userId, data);
  }
  async markMessagesAsRead(userId: string, data: ChatmessagesInterface) {
    return this.chatRepository.markMessagesAsRead(userId, data);
  }
  async markMessagesAsReadDriver(userId: string, data: ChatmessagesInterface) {
    return this.chatRepository.markMessagesAsReadDriver(userId, data);
  }
  async getMessages(
    chatId: string,
    accountId: string,
    page: number = 1,
    limit: number = 20,
  ) {
    return this.chatRepository.getMessages(chatId, accountId, page, limit);
  }


}
