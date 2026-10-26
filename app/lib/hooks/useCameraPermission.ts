import { Camera } from "expo-camera";

export async function requestCameraPermission(): Promise<boolean> {
    try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        if (status !== "granted") {
            console.warn("🚫 Permiso de cámara denegado");
            return false;
        }
       // console.log("📷 Permiso de cámara otorgado");
        return true;
    } catch (e) {
        console.error("Error solicitando permiso de cámara", e);
        return false;
    }
}
