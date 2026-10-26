import type { SeatsPerFloor, VehicleFormData, VehicleLayout, VehicleSeat } from "./Route.type";

/** Formulario de distribución tradicional; no amplía el DTO SVG de la API. */
export interface LegacyVehicleFormData extends VehicleFormData {
    layout: VehicleLayout;
    seats: VehicleSeat[];
    seatsDistribution: SeatsPerFloor[];
}
