export const DRIVERTRIP_REPOSITORY = 'DRIVERTRIP_REPOSITORY';
export interface DrivertripRepository {
    findAll(query: any): Promise<any>;


}