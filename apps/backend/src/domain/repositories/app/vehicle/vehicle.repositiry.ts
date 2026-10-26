export const VEHICLE_REPOSITORY = 'VEHICLE_REPOSITORY';
export interface VehicleRepository {
  findAll(query: any): Promise<any>;
}
