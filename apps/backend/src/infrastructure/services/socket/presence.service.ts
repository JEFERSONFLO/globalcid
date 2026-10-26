import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

interface ConnectedClient {
  socketId: string;
  userId: string;
}

@Injectable()
export class PresenceService {
  private connectedClients: ConnectedClient[] = [];
  private lastDisconnectTimes: Record<string, string> = {};
  private userSubscribers: Record<string, Socket[]> = {};

  addConnection(socketId: string, userId: string) {
    this.connectedClients.push({ socketId, userId });
    console.log(`🟢 Usuario conectado: ${userId}`);

    delete this.lastDisconnectTimes[userId];
  }

  removeConnection(socketId: string) {
    const user = this.connectedClients.find((c) => c.socketId === socketId);
    if (!user) return;

    this.connectedClients = this.connectedClients.filter(
      (client) => client.socketId !== socketId,
    );

    // Solo marcar como offline si ya no quedan más conexiones de ese usuario
    const stillConnected = this.connectedClients.some(
      (c) => c.userId === user.userId,
    );

    if (!stillConnected) {
      const now = new Date().toISOString();
      this.lastDisconnectTimes[user.userId] = now;
      console.log(`🔴 Usuario desconectado: ${user.userId} a las ${now}`);
      this.notifySubscribers(user.userId, 'offline');
    }
  }

  isUserOnline(userId: string): boolean {
    return this.connectedClients.some((client) => client.userId === userId);
  }

  getLastDisconnectTime(userId: string): string | undefined {
    return this.lastDisconnectTimes[userId];
  }

  getUserIdBySocketId(socketId: string): string | null {
    const client = this.connectedClients.find((c) => c.socketId === socketId);
    return client?.userId || null;
  }

  getConnectedClients() {
    return this.connectedClients;
  }

  subscribeToUser(userId: string, client: Socket) {
    if (!this.userSubscribers[userId]) {
      this.userSubscribers[userId] = [];
    }

    // Evitar duplicados
    const alreadySubscribed = this.userSubscribers[userId].some(
      (socket) => socket.id === client.id,
    );

    if (!alreadySubscribed) {
      this.userSubscribers[userId].push(client);
    }
  }

  notifySubscribers(userId: string, status: 'online' | 'offline') {
    const subscribers = this.userSubscribers[userId];
    const timeAt =
      status === 'online' ? 'ahora' : this.getLastDisconnectTime(userId);

    if (!subscribers) return;

    const payload = {
      userId,
      status,
      timeAt,
    };

    for (const socket of subscribers) {
      // Validar que el socket esté conectado
      if (socket.connected) {
        socket.emit('userStatus', payload);
      }
    }

    // Limpiar suscriptores desconectados
    this.userSubscribers[userId] = subscribers.filter((s) => s.connected);
  }
  getSocketsByUserId(userId: string): string[] {
    return this.connectedClients
      .filter(client => client.userId === userId)
      .map(client => client.socketId);
  }

}
