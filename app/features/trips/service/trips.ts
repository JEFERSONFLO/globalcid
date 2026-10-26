import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const Trips = async () => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.get("/Trip", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};
