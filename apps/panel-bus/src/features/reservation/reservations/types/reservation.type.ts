
export type ReservationStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "DENIED" | "ALL";
export interface Reservation {
    id: string;
    totalPrice: string;
    used: "ACTIVE" | "COMPLETED" | "UNUSED" | "CANCELED" | "REJECTED";
    reservedSeats: ReservedSeat[];
    route: Route;
    bus: Bus;
    passenger: Passenger | null;
    passengerclient?: CashClient | null;
    seatsReserved: number;
    status: ReservationStatus;
    busAvailability: BusAvailability;
}

export interface ReservedSeat {
    id: string;
    seat: Seat;
}

export interface Seat {
    id: string;
    name: string;
}

export interface Route {
    id: string;
    name: string;
}

export interface Bus {
    id: string;
    name: string;
    model: string;
    plate: string;
    floors: number;
    seatsTotal: number;
}

export interface Passenger {
    id: string;
    first_name: string;
    last_name: string;
    dni: string | null;
    avatar: string;
    account: Account
}
export interface CashClient {
    id: string;
    firstName: string;
    lastName: string;
    documentNumber: string;
    email: string;
}

export interface Account {
    email: string
}
export interface BusAvailability {
    startDate: string; // ISO string
    arrivalTerminalAddress: string;
    arrivalTerminalName: string;
    departureTerminalAddress: string;
    departureTerminalName: string;
    durationMinutes: string; // minutos (por ejemplo "120") o HH:MM
    departureTerminal?: { name: string; address: string | null } | null;
    arrivalTerminal?: { name: string; address: string | null } | null;
}

// Lista principal
export type ReservationsResponse = Reservation[];


export const statusMap: Record<ReservationStatus, string> = {
    PENDING: "Pendiente",
    ACCEPTED: "Aceptada",
    REJECTED: "Rechazada",
    DENIED: "Denegada",
    ALL: "Todas",
};
