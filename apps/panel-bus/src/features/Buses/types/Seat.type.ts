import type { VehicleLayoutType } from "./VehicleLayouts.type";

export interface BusSeatResponse {
    id: string;
    name: string;
    floors: number;
    typeVehicle: VehicleLayoutType,
    type: string,
    svgLayout: SvgLayout;
    seats: Seat[];
}

export interface SvgLayout {
    id: string
}

export type OperationalStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE"
export type BookingStatus = "AVAILABLE" | "RESERVED" | "RECLINABLE"
export interface SvgSeat {
    svgSeatId: string
}
export interface Seat {
    id: string,
    name: string,
    svgSeat: SvgSeat,
    isSpecial: boolean,
    operationalStatus: OperationalStatus,
    bookingStatus: BookingStatus
}

