import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";
import { Route } from "../types/Route";

export type TripMode = "RESERVED" | "QUICK";

export const getRoutes = async (type: TripMode): Promise<Route[]> => {
  try {
    const response = await api.get<Route[]>("/app/route/all", {
      params: { type },
    });
    return response.data;
  } catch (error: unknown) {
    handleApiError(error);
  }
};
