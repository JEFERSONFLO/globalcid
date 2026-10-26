import { api } from "../../../../services/axiosInstance";

export const logoutService = async () => {
  try {
    const response = await api.post("Auth-DashboardBus/logout/admin", {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error("Error al verificar sesión:", error);
    return null;
  }
};
