export interface TripResponse {
    id: string;
    status: "Available " | "InProgress" | "Completed" | "Canceled" | string;
    driver: Driver;
    reservations: Reservation[];
    occupiedSeats: number;
    totalSeats: number;
    seats: string;
    totalTripCredits: number;
    tripNumber: string;
}

export interface Driver {
    id: string;
    vehicles: Vehicle[];
}

export interface Vehicle {
    id: string;
    brand: string;
    model: string;
    type: string;
    seatsInfo: SeatInfo[];
    totalSeats: number;
}

export interface SeatInfo {
    id: string;
    isAvailable: boolean;
}

export interface Reservation {
    id: string;
    seatsReserved: number;
    rideStatus: "ON_THE_WAY" | "WAITING" | "PICKED_UP" | "DROPPED_OFF" | string;
    route: Route;
    passenger: Passenger;
    passengerTotal: number;
}

export interface Route {
    id: string;
    origin: string;
    destination: string;
    costPerSeat: number;
    originLat: number;
    originLng: number;
    destinationLat: number;
    destinationLng: number;
}

export interface Passenger {
    idReservation: string;
    id: string;
    first_name: string;
    last_name: string;
    avatar: string | null;
    account: Account;
    latitude: number | string;
    longitude: number | string;
}

export interface Account {
    phone: string | null;
}
