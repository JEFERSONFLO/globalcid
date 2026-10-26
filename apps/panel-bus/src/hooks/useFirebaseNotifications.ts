// src/hooks/useFirebaseNotifications.ts
import { useEffect, useRef } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '../firebase/firebase';
import { tokenfcmwebservice } from '../services/tokenWeb.service';

const VAPID_KEY =
  'BGalnmcthFf-xgujrqKbnZlJzkMqb2mrY2-jAJaKLqvnGQxhaLpxFM9IVEooO1hvFxYJD0Ir96Yy2XVBMuQibdE';

async function registerNotifications() {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return;

  try {
    // Reutiliza el SW si ya está registrado, en vez de registrar otro en paralelo
    let registration = await navigator.serviceWorker.getRegistration(
      '/firebase-messaging-sw.js'
    );

    if (!registration) {
      registration = await navigator.serviceWorker.register(
        '/firebase-messaging-sw.js'
      );
    }

    // Espera a que el SW esté realmente activo antes de pedir el token
    await navigator.serviceWorker.ready;

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      console.warn('⚠️ Permiso de notificación denegado');
      return;
    }

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!token) {
      console.warn('⚠️ No se obtuvo token');
      return;
    }

    console.log('✅ Token FCM:', token);
    await tokenfcmwebservice({ fcmToken: token });
    return token;
  } catch (error) {
    console.error('❌ Error configurando notificaciones:', error);
  }
}

export function useFirebaseNotifications() {
  const initialized = useRef(false);

  useEffect(() => {
    // Evita doble ejecución en React StrictMode (dev) que puede
    // disparar dos getToken() en paralelo y abortar el primero
    if (initialized.current) return;
    initialized.current = true;

    registerNotifications();

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('📲 Notificación en primer plano:', payload);

      const notification = payload.notification;
      if (!notification) return;

      new Notification(notification.title ?? 'Nueva notificación', {
        body: notification.body,
        icon: notification.icon,
      });
    });

    return unsubscribe;
  }, []);
}
