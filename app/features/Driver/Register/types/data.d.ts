import { DocumentType } from "./Document.type";
import { SeatInfo } from './SeatInfo.type';
import { VehicleType } from "./Vehicletype.type";
export type FormData = {
    typeDocument: DocumentType
    documentNumber: string
    brand: string,
    model: string,
    plate: string,
    soatValidUntil: string,
    seats: string,
    licenseNumber: string,
    type: VehicleType,
    floors: string,
    color: string
    seatsInfo: SeatInfo[]

}
export type FormDataAPi = Omit<FormData, 'floors' | 'seats'> & {
    floors: number;
    seats: number;
    routerId?: string[];
};
