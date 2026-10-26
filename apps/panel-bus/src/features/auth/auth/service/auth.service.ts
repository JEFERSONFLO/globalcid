import { api } from "../../../../services/axiosInstance";
import type { LoginInterface } from "../interfaces/LoginInterface";

export const LoginService = async (data: LoginInterface) => {
  try {
    const response = await api.post("Auth-DashboardBus/admin", data);
    return response;
  } catch (error) {
    console.error("Error en LoginService:", error);
    throw error;
  }
};
