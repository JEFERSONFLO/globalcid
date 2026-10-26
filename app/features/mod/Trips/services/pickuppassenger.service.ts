import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { PickUpPassengerInterface } from "../interfaces/PickUpPassenger.interface";

export const PickUpPassengerService = async (
  data: PickUpPassengerInterface
) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post("/reservations/going/to/pickup", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};
