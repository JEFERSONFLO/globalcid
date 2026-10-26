import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { HistoryItem } from "../interface/history.interface";

export interface HistoryFilters {
  status?: string;
  rideStatus?: string;
}

export const HistoryService = async (
  filters?: HistoryFilters,
): Promise<HistoryItem[]> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.get("/Trip/history-my-trips", {
      headers: { Authorization: `Bearer ${token}` },
      params: filters,
    });

    return response.data.data.Historys;
  } catch (error: any) {
    handleApiError(error);
  }
};
export enum ReservationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  DENIED = "DENIED",
  REJECTED = "REJECTED",
}

export enum RideStatus {
  WAITING = "WAITING",
  ON_THE_WAY = "ON_THE_WAY",
  PICKED_UP = "PICKED_UP",
  DROPPED_OFF = "DROPPED_OFF",
}
