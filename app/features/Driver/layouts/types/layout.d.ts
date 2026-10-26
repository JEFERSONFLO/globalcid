export interface Seat {
    id: string;
    svgSeatId: string;
    label: string;
}

export interface Floor {
    id: string;
    layoutId: string;
    floor: number;
    svgMarkup: string;
    seats: Seat[];
}

export interface LayoutResponse {
    id: string;
    key: string;
    name: string;
    description: string;
    floor: number;
    vehicleTypes: string;
    floors: Floor[];
}
