export interface BusAvailabilityResponse {
  id: string;
  price: string;
  bus: Bus;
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
  type: string;
  precioEncomiendas: number,
  //maxSize: true,
  cargoMaxWeight: number,
  cargoMaxLength: number,
  cargoMaxWidth: number,
  cargoMaxHeight: number,
  /* LÍMITES POR PAQUETE */
  packageMaxWeight: number,
  packageMaxLength: number,
  packageMaxWidth: number,
  packageMaxHeight: number,

  packagePricePerM3: number,
  packagePricePerKg: number,
  svgLayout: SvgLayout;
  services: any[];
  seats: BusSeat[];
}
export interface BusSeat {
  id: string;
  bookingStatus: string;
  name: string;
  operationalStatus: string;
  svgSeatId: string;
}
export interface SvgFloorSeat {
  id: string;
  svgSeatId: string;
}

export interface SvgFloor {
  id: string;
  svgMarkup: string;
  seats: SvgFloorSeat[];
}

export interface SvgLayout {
  id: string;
  floors: SvgFloor[];
}
