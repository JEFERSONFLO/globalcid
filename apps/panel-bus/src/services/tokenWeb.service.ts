

export interface fcmTokenInterface {
    fcmToken: string
}

import { api } from "./axiosInstance";

export const tokenfcmwebservice = async (data: fcmTokenInterface) => {
    try {
        const response = await api.post("panel-bus/devices/token-fcm/web", data, {
            withCredentials: true,
        });
        return response.data;
    } catch (error) {
        console.error("Error al verificar sesión:", error);
        return null;
    }
};
