// types/history.ts
export interface Route {
  id: string;
  origin: string;
  destination: string;
}

export interface Reservation {
  id: string;
  seatsReserved: number;
  status: "ACCEPTED" | "PENDING" | "REJECTED" | string;
  route: Route;
}

export interface TripHistory {
  id: string;
  rating: number
  tripNumber: string;
  status: "InProgress" | "Completed" | "Cancelled" | string;
  createdAt: string;
  reservations: Reservation[];
  totalPassengers: number;
}
