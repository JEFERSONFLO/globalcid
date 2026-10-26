import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
export const HistoryReservationBus = async (
    status?: ReservationStatus,
    page: number = 1,
    perPage: number = 20
): Promise<ReservationItem[]> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.get('/CompanyTenant/reservation/all/history', {
            headers: { Authorization: `Bearer ${token}` },
            params: {
                ...(status ? { status } : {}),
                page,
                perPage,
            },
        });

        return response.data;  // <-- vuelve el array, sin cambios
    } catch (error: any) {
        handleApiError(error);
    }
};


export type ReservationStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "DENIED";

export interface ReservationItem {
    id: string;
    status: ReservationStatus;
    encomienda: boolean,
    totalPrice: number,
    busAvailability: BusAvailability;
    bus: Bus;

}

export interface BusAvailability {
    id: string;
    arrivalTime: string;
    arrivalTerminalAddress: string;
    arrivalTerminalName: string;
    departureTerminalAddress: string;
    departureTerminalName: string;
    departureTime: string;
    price: string;
}

export interface Bus {
    company: Company;
}

export interface Company {
    id: string;
    name: string;
    publicData: CompanyPublicData;
}

export interface CompanyPublicData {
    logoUrl?: string;
}

export type ReservationsResponse = ReservationItem[];
