import {

  RegisterDriverDto,
} from 'src/aplication/dtos/app/driver/register-driver.dto';

export const DRIVER_REPOSITORY = 'DRIVER_REPOSITORY';
export interface DriverRepository {
  /* registerDriver(accountId: string, data: RegisterDriverDto): Promise<any>; */

  /*   addGalleryPhotos(accountId: string, data: GaleryPhotosDto): Promise<any>; */

  driverDetails(idDriver: string, accountId: string);
}
