import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const ReservationBusId = async (
  idReservation: string
): Promise<ReservationData> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.get(
      `/CompanyTenant/reservation/${idReservation}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error in ReservationBusId:", error);
    handleApiError(error);
  }
};

export const PaymentRetry = async (id: string) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    const response = await api.post(
      `/PaymentRetry/PaymentRetry/${id}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error in PaymentRetry:", error);
    handleApiError(error);
  }
};

export interface Ecomienda {
  id: string;
  dni: string;
  descripcion: string;
  palabraSecreta: string;
}
export type StatusReservation = "PENDING" | "ACCEPTED" | "DENIED" | "REJECTED";
export interface ReservationData {
  id: string;
  status: StatusReservation;
  seatsReserved: number;
  totalPrice: string;
  encomienda: boolean;
  encomiendas: Ecomienda[];
  busAvailability: Availability;
  bus: Bus;
}

export interface Availability {
  id: string;
  departureTime: string;
  durationMinutes: string;
  arrivalTime: string;
  arrivalTerminal: Terminal;
  departureTerminal: Terminal;
  price: string;
  startDate: string;
  encomiendaCost: string;
}

export interface Terminal {
  name: string;
  address: string;
}

export interface Bus {
  id: string;
  name: string;
  company: Company;
  route: Route;
}

export interface Route {
  id: string;
  name: string;
}

export interface Company {
  name: string;
}
