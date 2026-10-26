// service/rating.service.ts
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export interface RatingDto {
  reservationId: string;
  rating: number;
}

export const ratingPatch = async (data: RatingDto) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.patch(`/reservations/rating`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    handleApiError(error);
    throw error;
  }
};
