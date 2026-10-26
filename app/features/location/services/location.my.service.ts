import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { MyLocation } from "../types/mylocation";

export const LocationMy = async (data: MyLocation) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post("/user/location-my", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.log(" Error en Localización", error);
    handleApiError(error);
  }
};
