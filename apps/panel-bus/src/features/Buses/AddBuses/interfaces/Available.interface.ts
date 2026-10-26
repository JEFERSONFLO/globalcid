import type { Meta } from "../../../Terminales/interfaces/Terminal.interface";

export interface Bus {
    id: string;
    name: string;
}

export interface Terminal {
    id: string;
    name: string;
    address: string;
}

export interface BusAvailabilityResponse {
    data: BusAvailability[];
    meta: Meta;
}

export interface BusAvailability {
    id: string;
    bus: Bus;
    startDate: string;
    status: boolean;
    endDate: string;
    departureTime: string;
    durationMinutes: string;
    arrivalTime: string;
    available: boolean;
    price: number;
    departureTerminal: Terminal;
    arrivalTerminal: Terminal;
    ruta: RouteAbailability
}
export interface RouteAbailability {
    id: string;
    name: string;
    origin: string;
    destination: string;
    destinationLat: number;
    destinationLng: number;
    originLat: number;
    originLng: number;
};

export interface CreateAvailable {
    busId: string;
    startDate: string;
    endDate: string;
    routeId: string;
    departureTime: string;
    durationMinutes: string;
    arrivalTime: string;
    price: number;
    departureTerminalId: string;
    arrivalTerminalId: string;
}

export type UpdateAvailables = Partial<CreateAvailable>;
