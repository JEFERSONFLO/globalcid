import { DriverValid } from "src/aplication/dtos/app/driver/driver-valid.dto";

export const DRIVERVALID_REPOSITORY = 'DRIVER-VALID_REPOSITORY';
export interface DriverValidRepository {
    AccountValid(adminId: string)

    validFace(adminId: string, data: DriverValid);

    validDocument(adminId: string, data: DriverValid);

    validVehiclePhotos(adminId: string, data: DriverValid);

    validDriverGeneral(adminId: string, data: DriverValid);
}
