import { api } from "./axiosInstance";

export const checkSession = async () => {
    try {
        const response = await api.get("Auth-DashboardBus/check-session");
        //console.log("respuesta de la verificación de session", response.data);
        return response.data;
    } catch (error) {
        console.error("Error al verificar sesión:", error);
        return null;
    }
};
