// service/History.service.ts
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

// 🔹 StatusTrip definido en el front
export const StatusTrip = {
    Available: "Available",
    InProgress: "InProgress",
    Completed: "Completed",
    Canceled: "Canceled",
} as const;

// 🔹 Tipo que solo permite los valores válidos
export type StatusTrip = (typeof StatusTrip)[keyof typeof StatusTrip];

// 🔹 Filtros
export interface HistoryFilters {
    status?: StatusTrip; // ✅ ahora solo uno válido
    limit?: number;
    offset?: number;
}

// 🔹 Servicio
export const historyServices = async (filters: HistoryFilters = {}) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.get("/driver/history/trips", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: filters, // { status, limit, offset }
        });

        return response.data;
    } catch (error: any) {
        console.log("Error en historyServices:", error);
        handleApiError(error);
    }
};
export type tripdata = {
    TripId: string
}
export type PassengerTrip = {
    id: number;
    name: string;
    avatar: string;
    seat: string;
    credits: number;
};

export type TripDataResponse = {
    origin: string;
    destination: string;
    date: string; // formateado tipo "15 Nov 2023 - 08:30 AM"
    passengers: PassengerTrip[];
};

export const historyDetailsServices = async (data: tripdata): Promise<TripDataResponse> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.post("/Trip/history/trip/details", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error: any) {
        console.log("Error en historyServices:", error);
        handleApiError(error);
    }
};