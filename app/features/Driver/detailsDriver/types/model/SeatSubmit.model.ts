export interface Seats {
   idSeat: string;
}
export interface SeatSubmit {
   idDriver: string;
   idRoute: string;
   idVehicle: string;
   quotedFarePerSeat: number;
   seats?: Seats[];
}

interface ReservationDriver {
   idDriver: string;
   fullName: string;
   avatar: string;
   rating: string;
   phone: string;
}
interface ReservationVehicle {
   model: string;
   brand: string;
   year: number;
}
export interface ReservationResponse {
   id: string;
   driver: ReservationDriver;
   vehicle: ReservationVehicle;
   origen: string;
   destination: string;
   seats: string;
}
