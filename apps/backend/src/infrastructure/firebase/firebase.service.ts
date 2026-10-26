// src/shared/firebase/firebase.service.ts
import { Inject, Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import type { App } from 'firebase-admin/app';
import { getMessaging, Message, BatchResponse } from 'firebase-admin/messaging';
import { getAuth, DecodedIdToken } from 'firebase-admin/auth';


@Injectable()
export class FirebaseService {
    constructor(
        @Inject('FIREBASE_ADMIN')
        private readonly firebaseApp: App,
    ) { }
    async sendNotificationToDevice(
        token: string,
        payload: Omit<Message, 'token'>,
    ) {
        try {
            const response = await getMessaging(this.firebaseApp).send({
                token,
                ...payload,
            });

            console.log('Notificación enviada correctamente al dispositivo', token);

            return response;
        } catch (error: any) {
            console.error(
                `Error al enviar notificación FCM al token ${token}:`,
                error?.code || error?.message || error,
            );

            if (
                error?.code ===
                'messaging/registration-token-not-registered'
            ) {
                console.log(`Token inválido, eliminar de DB: ${token}`);
            }

            return null;
        }
    }
    /*     async sendNotificationToDevice(
            token: string,
            payload: Omit<admin.messaging.Message, 'token'>
        ) {
            try {
                const response = await this.firebaseAdmin.messaging().send({
                    token,
                    ...payload,
                });
                console.log('Notificación enviada correctamente al dispositivo', token);
                return response;
            } catch (error: any) {
                // Solo logueamos, no lanzamos excepción
                console.error(
                    `Error al enviar notificación FCM al token ${token}:`,
                    error.code || error.message || error
                );
    
                // Opcional: si el token no está registrado, podrías borrarlo de la DB
                if (error.code === 'messaging/registration-token-not-registered') {
                    console.log(`Token inválido, eliminar de DB: ${token}`);
                    // await this.userRepository.removeDeviceToken(token);
                }
    
                return null; // Retornamos null para indicar que no se envió
            }
        }
     */

    /*     async sendNotificationToMany(
            tokens: string[],
            payload: Omit<admin.messaging.Message, 'token' | 'tokens'>
        ): Promise<admin.messaging.BatchResponse | null> {
            try {
                const response = await this.firebaseAdmin.messaging().sendEachForMulticast({
                    tokens,
                    ...payload,
                });
                console.log(`📢 Notificación enviada a ${tokens.length} dispositivos`, response);
                return response;
            } catch (error) {
                console.error('❌ Error al enviar notificación a múltiples dispositivos:', error);
                throw error;
            }
        } */

    async sendNotificationToMany(
        tokens: string[],
        payload: Omit<Message, 'token' | 'tokens'>,
    ): Promise<BatchResponse | null> {
        try {
            const response = await getMessaging(this.firebaseApp)
                .sendEachForMulticast({
                    tokens,
                    ...payload,
                });

            console.log(
                `📢 Notificación enviada a ${tokens.length} dispositivos`,
                response,
            );

            return response;
        } catch (error) {
            console.error(
                '❌ Error al enviar notificación a múltiples dispositivos:',
                error,
            );

            throw error;
        }
    }

    /*  async sendNotificationToTopic(topic: string, payload: Omit<admin.messaging.Message, 'topic'>) {
         try {
             const response = await this.firebaseAdmin.messaging().send({
                 topic,
                 ...payload,
             });
             console.log(`📢 Notificación enviada al tópico "${topic}"`, response);
             return response;
         } catch (error) {
             console.error('❌ Error al enviar notificación a tópico:', error);
             throw error;
         }
     } */
    async sendNotificationToTopic(
        topic: string,
        payload: Omit<Message, 'topic'>,
    ) {
        try {
            const response = await getMessaging(this.firebaseApp).send({
                topic,
                ...payload,
            });

            console.log(
                `📢 Notificación enviada al tópico "${topic}"`,
                response,
            );

            return response;
        } catch (error) {
            console.error(
                '❌ Error al enviar notificación a tópico:',
                error,
            );

            throw error;
        }
    }
    /*  async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
         try {
             return await this.firebaseAdmin.auth().verifyIdToken(idToken);
         } catch (error) {
             console.error('Error verificando token de Firebase:', error);
             throw error;
         }
     } */
    async verifyIdToken(
        idToken: string,
    ): Promise<DecodedIdToken> {
        try {
            return await getAuth(this.firebaseApp)
                .verifyIdToken(idToken);
        } catch (error) {
            console.error(
                'Error verificando token de Firebase:',
                error,
            );

            throw error;
        }
    }

}
