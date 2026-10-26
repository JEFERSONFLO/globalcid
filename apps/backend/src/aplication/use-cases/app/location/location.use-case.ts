import { Injectable } from '@nestjs/common';
import { LocationDto, ValidationLocationDto } from 'src/aplication/dtos/app/location/location.dto';
import { LocationInterface } from 'src/aplication/interfaces/location.interface';
import { PrismaLocationRepository } from 'src/infrastructure/persistence/prisma/app/location/location.repository';
@Injectable()
export class LocationUseCase {
  constructor(private readonly LocationRepository: PrismaLocationRepository) { }

  async execute(accountId: string, data: ValidationLocationDto): Promise<any> {
    return this.LocationRepository.locationUser(accountId, data);
  }
  async myLocation(id: string, data: LocationDto) {
    return this.LocationRepository.myLocation(id, data);
  }
}
