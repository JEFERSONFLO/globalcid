import {
    DriverListResult,
    ListDriversQueryDto,
} from 'src/aplication/dtos/admin/driver/list-drivers-query.dto';

export const DRIVERADMIN_REPOSITORY = 'DRIVER.ADMIN_REPOSITORY';
export interface DriverAdminRepository {
    findAll(query: ListDriversQueryDto): Promise<DriverListResult>;
    findById(id: string): Promise<unknown>;
}
