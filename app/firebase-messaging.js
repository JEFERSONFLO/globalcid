// firebase-messaging.js
import messaging from '@react-native-firebase/messaging';

messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('[🔥 background message]', remoteMessage);
});
