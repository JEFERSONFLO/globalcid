import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { TripRequestInterface } from "../interfaces/TripsRequest.interface";

export const ReservationPending = async (): Promise<TripRequestInterface[]> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.get("/reservations/pending", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.log("error ReservationPending", error);
    handleApiError(error);
  }
};



export interface CurrenTripsResponse {
  id: string
  status: string
  origin: string
  destination: string
  totalSeats: number
  availableSeats: number
  seatsSummary: string
  creditsTotal: string
}
export const CurrentsTrips = async (): Promise<CurrenTripsResponse> => {


  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.get("/reservations/currentsTrip", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
   // console.log("error CurrentsTrips", error);
    handleApiError(error);
  }
}
