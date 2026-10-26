// src/hooks/useFirebaseNotifications.ts
import { useEffect } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '../firebase/firebase';
import { tokenfcmwebservice, type fcmTokenInterface } from '../services/tokenWeb.service';


export function useFirebaseNotifications() {
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker
                .register('/firebase-messaging-sw.js')
                .then(async (registration) => {
                    const permission = await Notification.requestPermission();
                    if (permission === 'granted') {
                        try {
                            const token = await getToken(messaging, {
                                vapidKey: 'BHiXNi3kJz4DrzKzW6U-y6lP8xI_kdY8t8-KGVt4Eu2rOWG0BZ2NPBRECUmopP-_zA2y6TUrYqnPTDkKvaGm0JY',
                                serviceWorkerRegistration: registration,
                            });
                            if (token) {
                                // 👉 Enviar token a tu backend
                                const data: fcmTokenInterface = { fcmToken: token };
                                const response = await tokenfcmwebservice(data);

                                if (!response) {
                                    console.warn('⚠️ No se pudo enviar el token al backend');
                                }

                            } else {
                                console.warn('⚠️ No se obtuvo token');
                            }
                        } catch (err) {
                            console.error('❌ Error obteniendo token:', err);
                        }
                    } else {
                        console.warn('⚠️ Permiso de notificación denegado');
                    }
                })
                .catch((err) => console.error('❌ Error registrando SW:', err));
        }

        const unsubscribe = onMessage(messaging, (payload) => {
            if (payload.notification) {
                new Notification(payload.notification.title ?? 'Nueva notificación', {
                    body: payload.notification.body,
                    icon: payload.notification.icon,
                });
            }
        });

        return () => unsubscribe();
    }, []);
}
