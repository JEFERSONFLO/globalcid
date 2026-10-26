import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { DeviceTokenRegistration } from "../types";

export const registerDeviceToken = async (
    data: DeviceTokenRegistration,
): Promise<void> => {
    try {
        /*    console.log("🔗 Enviando token FCM al servidor:", data); */
        const token = await getToken();
        ensureTokenExists(token);
        await api.post("/devices/token-fcm", data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        // console.log("✅ Token FCM enviado al servidorsss:", response);
    } catch (error: any) {
        // console.error("❌ Error en tokenFcmDevice:", error);
        handleApiError(error);
    }
}
