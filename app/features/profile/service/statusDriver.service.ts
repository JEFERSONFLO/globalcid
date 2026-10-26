
import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";

export type DriverStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "noaccount";

export type Step =
  | "SELECT_SEAT_VEHICLE"
  | "FACE_VERIFICATION"
  | "VEHICLE"
  | "VEHICLE_DOCUMENTS"
  | "VEHICLE_GALLERY"
  | "ROUTES_VEHICLE"
  | "COMPLETED";

export interface StatusValidDriver {
  status: DriverStatus;
  step?: Step;
}

export const validStatusDriver = async (): Promise<StatusValidDriver> => {
  try {
    const response =
      await api.get<StatusValidDriver>("/driver/valid/status");
    return response.data;
  } catch (error: unknown) {
    handleApiError(error);
  }
};
