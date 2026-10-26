// application/notification/notification.service.ts
import { Inject, Injectable } from '@nestjs/common';

import type { App } from 'firebase-admin/app';
import { getMessaging, Message } from 'firebase-admin/messaging';

@Injectable()
export class NotificationService {
    constructor(
        @Inject('FIREBASE_ADMIN')
        private readonly firebaseApp: App,
    ) { }

    async sendPushNotification(
        token: string,
        payload: Omit<Message, 'token'>,
    ) {
        return await getMessaging(this.firebaseApp).send({
            token,
            ...payload,
        });
    }
}