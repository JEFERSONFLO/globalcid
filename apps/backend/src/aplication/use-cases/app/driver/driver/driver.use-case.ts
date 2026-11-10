import { Injectable } from '@nestjs/common';
import { StatusTrip } from 'generated/prisma/client';
import { AssignPointDto } from 'src/aplication/dtos/app/driver/assign-point.dto';
import {
  RegisterDriverDto,
  RoutesDriver,
} from 'src/aplication/dtos/app/driver/register-driver.dto';
import { RoutesPreferred } from 'src/aplication/dtos/app/driver/routers.dto';
import { PrismaDriverRepository } from 'src/infrastructure/persistence/prisma/app/driver/driver.repository';
import { PrismaDrivertripsRepository, ReservationDto } from 'src/infrastructure/persistence/prisma/app/driver/drivertrips.repository';

@Injectable()
export class DriverUseCase {
  constructor(
    private readonly DriverRepository: PrismaDriverRepository,
    private readonly DriverTripRepository: PrismaDrivertripsRepository,
  ) { }

  /*  async registerDriver(
     accountId: string,
     data: RegisterDriverDto,
   ): Promise<any> {
     return this.DriverRepository.registerDriver(accountId, data);
   }
  */
  async registerRoutesDriver(data: RoutesDriver): Promise<any> {
    return this.DriverRepository.registerRoutesDriver(data);
  }
  /*  async addGalleryPhotos(
     accountId: string,
     data: GaleryPhotosDto,
   ): Promise<any> {
     return this.DriverRepository.addGalleryPhotos(accountId, data);
   } */

  async driverDetails(idDriver: string, accountId: string) {
    return this.DriverRepository.driverDetails(idDriver, accountId);
  }

  async getDriverProfile(accountId: string) {
    return this.DriverRepository.getDriverProfile(accountId);
  }
  async getDriverNotifications(accountId: string) {
    return this.DriverRepository.getDriverNotifications(accountId);
  }
  async driverme(accountId: string) {
    return this.DriverRepository.driverme(accountId);
  }
  async getDriverTripsRequest(accountId: string) {
    return this.DriverTripRepository.getDriverTripsRequest(accountId);
  }

  async historyTrip(
    accountId: string,
    filters: { status?: StatusTrip; limit?: number; offset?: number },
  ) {
    return this.DriverTripRepository.historyTrip(accountId, filters);
  }

  async currentFarePerSeat(accountId: string) {
    return this.DriverTripRepository.currentFarePerSeat(accountId);
  }

  async setFarePerSeat(accountId: string, farePerSeat: number) {
    return this.DriverTripRepository.setFarePerSeat(accountId, farePerSeat);
  }

  async driverValid(accountId: string) {
    return this.DriverTripRepository.driverValid(accountId);
  }

  async pendingDriver() {
    return this.DriverTripRepository.pendingDriver();
  }

  async pendingDriverId(id: string) {
    return this.DriverTripRepository.pendingDriverId(id);
  }

  async seatMe(accountId: string) {
    return this.DriverTripRepository.seatMe(accountId);
  }
  async routestMe(accountId: string) {
    return this.DriverTripRepository.routestMe(accountId);
  }

  async RoutePreferred(accountId: string, data: RoutesPreferred) {
    return this.DriverTripRepository.RoutePreferred(accountId, data);
  }

  async reservationDriver(accountId: string, data: ReservationDto) {
    return this.DriverTripRepository.reservationDriver(accountId, data);
  }
  async assignpoint(accountId: string, data: AssignPointDto) {
    return this.DriverTripRepository.assignpoint(accountId, data);
  }

  async getpoint(accountId: string, routeId: string) {
    return this.DriverTripRepository.getpoint(accountId, routeId);
  }
}
