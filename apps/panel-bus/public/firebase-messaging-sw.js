importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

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

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('📬 Notificación en segundo plano:', payload);
  const notificationTitle = payload.notification?.title ?? 'Notificación';
  const notificationOptions = {
    body: payload.notification?.body,
    icon: payload.notification?.icon,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
/*   apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID, */