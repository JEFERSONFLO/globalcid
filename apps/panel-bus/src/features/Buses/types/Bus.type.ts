import type { Meta } from "../../Terminales/interfaces/Terminal.interface";

// types/bus.type.ts
export interface Servicio {
    id: string;
    nombre: string;
    icono: string;
}

export interface Bus {
    id: string;
    placa: string;
    modelo: string;
    capacidad: number;
    estado: "activo" | "mantenimiento" | "inactivo";
    conductor: string;
    ruta: string;
    ultimaRevision: string;
    servicios: Servicio[];
}
// También puedes exportar tipos para filtros y formularios
export type BusEstado = "activo" | "mantenimiento" | "inactivo";
export type TipoCombustible = "gasolina" | "diesel" | "eléctrico" | "híbrido";

// Interface para crear/editar buses (sin id y con campos opcionales)
export interface BusForm {
    placa: string;
    modelo: string;
    capacidad: number;
    estado: BusEstado;
    conductor: string;
    ruta: string;
    ultimaRevision: string;
    año?: number;
    color?: string;
    kilometraje?: number;
    tipoCombustible?: TipoCombustible;
    aseguradora?: string;
    numeroPoliza?: string;
    fechaVencimientoPoliza?: string;
    observaciones?: string;
}

// Interface para los filtros de búsqueda
export interface BusFilters {
    search?: string;
    estado?: BusEstado;
    ruta?: string;
    conductor?: string;
    tipoCombustible?: TipoCombustible;
}

export interface BusResponse {
    data: Bus[]
    meta: Meta
}

export interface Bus {
    id: string;
    plate: string;
    name: string;
    model: string;
    type: string;
    seatsTotal: number;
    status: StatusBus;
    route: BusRoute;
    services: BusService[];
    typeVehicle: string
    availabilities: Availability[]
}

export interface BusService {
    id: string;
    name: string;
    icono: string
}

export interface BusRoute {
    id: string;
    name: string;
}
export type StatusBus = "ACTIVE" | "INACTIVE" | "MAINTENANCE"



export interface Availability {
    id: string,
    available: boolean,
    departureTime: string,
    startDate: string,
    endDate: string,
    durationMinutes: string,
    arrivalTime: string,
    price: string,
}