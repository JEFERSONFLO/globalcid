import { LocationInterface, LocationValidationInterface } from 'src/aplication/interfaces/location.interface';

export const LOCATION_REPOSITORY = 'LOCATION_REPOSITORY';
export interface LocationRepository {
  locationUser(accountId: string, data: LocationValidationInterface): Promise<any>;
  myLocation(id: string, data: LocationInterface): Promise<any>
}
