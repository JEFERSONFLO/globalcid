/* export interface BusSeatResponse {
    id: string;
    name: string;
    floors: number;
    layout: BusLayout;
    seats: Seat[];
}

export interface BusLayout {
    id: string;
    rows: number;
    columns: number;
    specialSeats: string[];
    showRearSeats: boolean;
}

export interface Seat {
    id: string;
    floor: number;
    column: number;
    row: number;
    isSpecial: boolean;
    name: string;
    position: "left" | "right" | "center" | "driver" | "rear" | string;
    positionIndex: number;
    seatCode: string;
    operationalStatus: SeatOperationalStatus
    bookingStatus: SeatBookingStatus
}

export type SeatOperationalStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE"
export type SeatBookingStatus = "AVAILABLE" | "RESERVED"

 */export interface BusSeatResponse {
    id: string;
    name: string;
    floors: number;
    seats: Seat[];
}

export interface Seat {
    id: string;
    name: string;
    isSpecial: boolean;
    operationalStatus: SeatOperationalStatus;
    bookingStatus: SeatBookingStatus;
    svgSeat: SvgSeat;
}

export interface SvgSeat {
    id: string;
    floorId: string;
    floor: {
        floor: number;
    };
}

export type SeatOperationalStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";
export type SeatBookingStatus = "AVAILABLE" | "RESERVED";



export interface BusSeatV2Response {
    seats: SeatsV2[];
    bus: BusV2;
}

export interface SeatsV2 {
    id: string;
    name: string;
    operationalStatus: SeatOperationalStatus;
    bookingStatus: SeatBookingStatus;
    svgSeat: SvgSeatV2;
}

export interface SvgSeatV2 {
    id: string;
    floorId: string;
    svgSeatId: string;
}

export interface BusV2 {
    id: string;
    svgLayout: {
        floors: SvgLayoutV2[];
    };
}

export interface SvgLayoutV2 {
    id: string;
    layoutId: string;
    floor: number;
    svgKey: string;
    viewBox: string;
    svgMarkup: string;
}