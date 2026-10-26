import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { TripDetailsDto } from "../types/TripDetails.dto";

export const TripDeatilsService = async (data: TripDetailsDto) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post("/Trip/client/details", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};

export const TripcompletedService = async (data: TripDetailsDto) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post("/Trip/completed", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};


export type TypePhoto =
  | "FRONT"
  | "BACK"
  | "LEFT_SIDE"
  | "RIGHT_SIDE"
  | "DASHBOARD"
  | "FRONT_SEATS"
  | "REAR_SEATS"
  | "LICENSE_PLATE";
export interface VehicleResponse {
  id: string;
  url: string;
  description: string;
  type: TypePhoto;
}
export interface VehicleId {
  VehicleId: string
}
export const VehiclePhotos = async (data: VehicleId): Promise<VehicleResponse[]> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post(`/Trip/vehicles/photo`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    handleApiError(error);
  }
};
