

import { api } from "./axiosInstance";
import { clearPrivateSessionCacheForLogout } from "./queryClient";

export const logoutservice = async () => {
    try {
        await api.post("auth/logout");
        clearPrivateSessionCacheForLogout();
    } catch (error) {
        if (!clearPrivateSessionCacheForLogout(error)) throw error;
    }
};
