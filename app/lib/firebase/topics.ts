import { getMessaging, subscribeToTopic } from "@react-native-firebase/messaging";

export async function subscribeToUpdateAppTopic() {
    try {
        const messaging = getMessaging(); 
        await subscribeToTopic(messaging, "updateApp"); 
        console.log('✅ Suscrito al topic "updateApp"');
    } catch (error) {
        console.error('❌ Error suscribiéndose al topic "updateApp":', error);
    }
}
