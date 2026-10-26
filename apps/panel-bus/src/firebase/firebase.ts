// src/firebase/firebase.ts
import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: 'AIzaSyBbm5ui2EhiCeYh-uS9f2EDmFtKsGeh_kQ',
  authDomain: 'globalcid-1dd44.firebaseapp.com',
  databaseURL: 'https://globalcid-1dd44-default-rtdb.firebaseio.com',
  projectId: 'globalcid-1dd44',
  storageBucket: 'globalcid-1dd44.firebasestorage.app',
  messagingSenderId: '435018137693',
  appId: '1:435018137693:web:7000ae514d08ea940a0db4',
  measurementId: 'G-FEQNGT4GXD',
};

const app = initializeApp(firebaseConfig);

// getAnalytics puede fallar en SSR o si está bloqueado por un adblocker
try {
  getAnalytics(app);
} catch (e) {
  console.warn('Analytics no disponible:', e);
}

export const messaging = getMessaging(app);
export default app;