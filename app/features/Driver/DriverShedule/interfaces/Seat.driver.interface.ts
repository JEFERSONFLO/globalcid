export interface BusSeatResponse {
  id: string;
  name: string;
  floors: number;
  seats: Seat[];
}

export interface Seat {
  id: string;
  floor: number;
  column: number;
  row: number;
  isSpecial: boolean;
  name: string;
  position:
    | "driver"
    | "copilot"
    | "rear_center"
    | "rear_right"
    | "rear_left"
    | string;
  positionIndex: number;
  seatCode: string;
  operationalStatus: SeatOperationalStatus;
  bookingStatus: SeatBookingStatus;
}

export type SeatOperationalStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";
export type SeatBookingStatus = "AVAILABLE" | "RESERVED";

/* layout: BusLayout;

export interface BusLayout {
    id: string;
    rows: number;
    columns: number;
    specialSeats: string[];
    showRearSeats: boolean;
}

*/
