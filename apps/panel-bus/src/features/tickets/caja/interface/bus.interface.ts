export interface ArrivalTerminal {
  name: string;
  address: string;
}
export interface DepartureTerminal {
  name: string;
  address: string;
}
export interface Bus {
  id: string;
  name: string;
  model: string;
  plate: string;
  floors: number;
  seatsTotal: number;
  allowPackages: boolean;
  maxSize: string;
  maxWeight: number;
  type: string;
  services: [];
}

export interface BusResponse {
  id: string;
  available: boolean;
  departureTime: string;
  durationMinutes: string;
  arrivalTime: string;
  price: number;
  arrivalTerminal: ArrivalTerminal;
  departureTerminal: DepartureTerminal;
  bus: Bus;
}


