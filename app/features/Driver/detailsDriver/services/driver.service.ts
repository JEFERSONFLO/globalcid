// services/driver.service.ts
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const DriverDetails = async (id: string) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.get(`/driver/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    handleApiError(error);
    throw error; // importante para que React Query maneje el error
  }
};
