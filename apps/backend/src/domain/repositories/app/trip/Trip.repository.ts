export const TRIP_REPOSITORY = 'TRIP_REPOSITORY';
export interface TripRepository {
  findAll(): Promise<any>;
}
