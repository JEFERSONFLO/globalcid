import { registerDeviceToken } from "@/features/devices/services/deviceService";
import { DeviceTokenRegistration } from "@/features/devices/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getMessaging, getToken } from "@react-native-firebase/messaging";
import * as Device from "expo-device";

const TOKEN_STORAGE_KEY = "fcm_token_sent_v1";

export async function getDeviceToken(): Promise<string | null> {
  try {
 
    const messaging = getMessaging();
    const token = await getToken(messaging);

 console.log("📱 Token del dispositivo FCM:", token);
    return token;
  } catch (error) {
   console.error("❌ Error obteniendo token FCM:", error);
    return null;
  }
}

export async function sendDeviceTokenToServerIfNeeded(token: string) {
  try {
    const savedToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);

    if (savedToken === token) {
     console.log("ℹ️ Token FCM ya fue enviado previamente");
      return;
    }

    const data: DeviceTokenRegistration = {
      fcmToken: token,
      platform: Device.osName || "Unknown",
      deviceBrand: Device.brand || "Unknown",
      deviceModel: Device.modelName || "Unknown",
    };

    const response = await registerDeviceToken(data);
    console.log("✅ Token FCM enviado al servidor:", response);

    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (error) {
    console.error("❌ Error enviando o guardando token FCM:", error);
  }
}
