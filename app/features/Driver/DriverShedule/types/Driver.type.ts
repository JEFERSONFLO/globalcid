export interface ServiceItem {
  id: string;
  name: string;
  icon: string;
}
export interface Services {
  id: string;
  service: ServiceItem[];
}

export type typeVehicle =
  | "auto"
  | "station-wagon"
  | "suv"
  | "minivan"
  | "van"
  | "camioneta"
  | "microbus";
export interface Bus {
  id: string;
  name: string;
  model: string;
  plate: string;
  floors: number;
  seatsTotal: number;
  services: Services[];
  type: string;
  typeVehicle: typeVehicle;
  allowPackages: boolean;
  maxSize: string;
  maxWeight: number;
}
export interface DepartureTerminal {
  name: string;
  address: string;
}
export interface AarrivalTerminal {
  name: string;
  address: string;
}
export interface BusesResponse {
  id: string;
  available: boolean;
  bus: Bus;
  durationMinutes: string;
  type?: string;
  rating?: number;
  departureTime: string;
  arrivalTime?: string;
  departure?: string;
  arrival?: string;
  terminalSalida?: string;
  terminalLlegada?: string;
  servicios?: string[];
  asientosDisponibles?: number;
  price?: number;
  arrivalTerminal: AarrivalTerminal;
  departureTerminal: DepartureTerminal;
}

export type BusesData = {
  id: string;
  date: string;
  idRoute: string;
};
