export interface HistoryResponse {
    data: {
        Historys: HistoryItem[];
    };
}
export type StatusReservation =
    | "ACTIVE"
    | "COMPLETED"
    | "UNUSED"
    | "CANCELED"
    | "REJECTED";

export interface HistoryItem {
    id: string
    trip: Trip;
    route: Route;
    totalCost: number
    status: StatusReservation
    createdAt: string;
    ratingReservation: number
}

export interface Route {
    id: string;
    origin: string;
    destination: string;
}

export interface Trip {
    id: string;
    status: string;
    createdAt: string;
    driver: Driver;
    time: string;
    creditsUsed?: number; // Agregado para los créditos usados
    duration?: string; // Mantenido por compatibilidad
}

export interface Driver {
    id: string
    alias: string
    avatar: string
    user: User;
    vehicles: Vehicle[];
    driverScore: DriverScore;
}

export interface User {
    first_name: string;
    last_name: string;
    avatar: string | null;
}

export interface Vehicle {
    brand: string;
    model: string;
}

export interface DriverScore {
    currentScore: number;
    stars: number;
}