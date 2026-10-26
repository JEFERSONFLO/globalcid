export interface VehicleFormData {
    brand: string;
    model: string;
    plate: string;
    floors: number;
    seatsTotal: number;
    routeId: string;
    allowPackages: boolean;
    maxWeight: number;
    maxSize: string;
    type: string;
    vehicleType: string
    svgLayoutId: string
    seatAssignments: SeatAssignment[]
}
/** Configuración visual de un piso, independiente del payload SVG de creación de buses. */
export interface VehicleLayout {
    rows: number;
    columns: { left: number; right: number };
    floor: number;
    layoutType: string;
    specialSeats: string[];
    showRearSeats: boolean;
}

export interface SeatAssignment {
    //    seatId: string;
    seatSvgId: string;
    name: string;
}
export interface SeatsPerFloor {
    floor: number;
    seats: number;
}
/** Asiento de la distribución visual (no es el DTO de asientos SVG). */
export interface VehicleSeat {
    id: string;
    seatCode: string;
    name: string;
    status: string;
    isSpecial: boolean;
    position: string;
    row: number;
    column: number;
    floor: number;
    positionIndex: number;
    meta?: Record<string, unknown>;
    /** Solo existe en los asientos asociados a plantillas SVG. */
    svgSeatId?: string;
    seatAssignments?: SeatAssignment[];
}


export type EditBusDto = Partial<VehicleFormData>;

export interface ServiceData {
    serviceId: string;
}
export interface AssignServiceData {
    idBus: string;
    services: ServiceData[];
}
export interface ServicesData {
    name: string;
    icon: string;
}

export interface RoutesResponse {
    id: string;
    name: string;
    origin?: string;
    destination?: string
    /** Opcionales: /app/route/all no incluye estos campos. */
    costPerSeat?: string
    busCount?: number
}
