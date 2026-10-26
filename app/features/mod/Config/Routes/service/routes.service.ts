import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { AssignPointDto, Points, RoutesPreferred } from "../types/routes.type";

const basePath = "/driver/";
export const RouteService = async () => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const { data } = await api.get(`${basePath}routes/Me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("RouteService response:", data);
    return data;
  } catch (error) {
    console.error("RouteService error:", error);
    handleApiError(error);
  }
};

export const RoutePreferredService = async (data: RoutesPreferred) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.post(`${basePath}routes/RoutePreferred`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("RoutePreferredService response:", data);
    return response.data;
  } catch (error) {
    console.error("RoutePreferredService error:", error);
    handleApiError(error);
  }
};

export const Assignpoint = async (data: AssignPointDto) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post(`${basePath}assign/point`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const GetPoint = async (id: string): Promise<Points> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.get(`${basePath}point/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("GetPoint response", GetPoint);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};
