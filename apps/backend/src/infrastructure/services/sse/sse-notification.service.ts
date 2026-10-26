// notifications/infrastructure/sse.service.ts

import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

@Injectable()
export class SseService {
  private clients = new Map<string, Subject<MessageEvent>>();

  connect(userId: string): Subject<MessageEvent> {
    const subject = new Subject<MessageEvent>();

    this.clients.set(userId, subject);

    return subject;
  }

  disconnect(userId: string): void {
    this.clients.delete(userId);
  }

  send(userId: string, payload: any): boolean {
    const client = this.clients.get(userId);

    if (!client) return false;

    client.next({
      data: payload,
    } as MessageEvent);

    return true;
  }

  sendMany(userIds: string[], payload: any): number {
    return userIds.reduce((sent, userId) => {
      return this.send(userId, payload) ? sent + 1 : sent;
    }, 0);
  }
}
