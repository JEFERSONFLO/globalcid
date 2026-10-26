import { AuthorizationStatus, getMessaging, requestPermission } from "@react-native-firebase/messaging";
import { PermissionsAndroid, Platform, Alert, Linking } from "react-native";

/**
 * Solicita permisos de notificaciones, ubicación y cámara.
 * Si se niegan, vuelve a intentar hasta que el usuario acepte o bloquee permanentemente.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    // 🧩 1️⃣ Notificaciones (Android 13+)
    if (Platform.OS === "android" && Platform.Version >= 33) {
      let granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );

      // Reintenta mientras no sea "never_ask_again"
      while (granted === PermissionsAndroid.RESULTS.DENIED) {
        console.warn("🚫 Permiso de notificaciones denegado, reintentando...");
        granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
      }

      if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
          "Permiso necesario",
          "Para recibir notificaciones, habilítalo desde los ajustes del sistema.",
          [
            { text: "Abrir ajustes", onPress: () => Linking.openSettings() },
            { text: "Cancelar", style: "cancel" },
          ]
        );
      }
    }

    // 🧩 2️⃣ Ubicación
    let locationGranted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );

    while (locationGranted === PermissionsAndroid.RESULTS.DENIED) {
      console.warn("🚫 Permiso de ubicación denegado, reintentando...");
      locationGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
    }

    if (locationGranted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Alert.alert(
        "Permiso de ubicación requerido",
        "Para continuar, activa la ubicación desde los ajustes del dispositivo.",
        [
          { text: "Abrir ajustes", onPress: () => Linking.openSettings() },
          { text: "Cancelar", style: "cancel" },
        ]
      );
    }

    // 🧩 3️⃣ Cámara
    let cameraGranted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA
    );

    while (cameraGranted === PermissionsAndroid.RESULTS.DENIED) {
      console.warn("🚫 Permiso de cámara denegado, reintentando...");
      cameraGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA
      );
    }

    if (cameraGranted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Alert.alert(
        "Permiso de cámara requerido",
        "Para usar la cámara, habilítala desde los ajustes del sistema.",
        [
          { text: "Abrir ajustes", onPress: () => Linking.openSettings() },
          { text: "Cancelar", style: "cancel" },
        ]
      );
    }

    // 🧩 4️⃣ Firebase Cloud Messaging (Android/iOS)
    const messaging = getMessaging();
    const authStatus = await requestPermission(messaging);
    const enabled =
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      console.warn("🚫 Permiso de notificaciones FCM denegado");
    }

    return enabled;
  } catch (error) {
    console.error("❌ Error al solicitar permisos:", error);
    return false;
  }
}
