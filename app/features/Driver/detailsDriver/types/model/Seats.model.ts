export interface SeatResponse {
    id: number;
    seatIndex: number;
    isAvailable: boolean;
    position: string;
}

export interface Seats {
    id: string,
    name: string,
    svgSeatId: string,
    key_svg: string,
    isAvailable: boolean
}
export interface SvgLayout {
    id: string,
    svgMarkup: string,
}
export interface SeatResponseV2 {
    seats: Seats[];
    svgLayout: SvgLayout;
}