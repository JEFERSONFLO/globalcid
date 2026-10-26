import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { Driver } from "../types/props";

interface FetchDriversParams {
  limit?: number;
  offset?: number;
  routerId?: string;
}

export const DriverService = async ({
  limit = 10,
  offset = 0,
  routerId,
}: FetchDriversParams = {}):Promise<Driver[]> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.get("/vehicle/findAll", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        limit,
        offset,
        routerId,
      },
    });

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};
