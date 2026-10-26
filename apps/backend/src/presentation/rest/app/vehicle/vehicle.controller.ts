import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { VehicleUseCase } from 'src/aplication/use-cases/app/vehicle/vehicle.use-case';
import { VehicleQueryDto } from 'src/infrastructure/dto/vehicle-query.dto';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@ApiTags('Aplication - Vehicles')
@ApiBearerAuth()
@Controller('vehicle')
export class VehicleController {
  constructor(private readonly VehicleUseCase: VehicleUseCase) { }
  @Get('findAll')
  async findAll(@Query() query: VehicleQueryDto) {
    return this.VehicleUseCase.findAll(query);
  }
  @Get('available/for/:routeId')
  async availableVehiclesForRoute(@Param('routeId') routeId: string) {
    return this.VehicleUseCase.availableVehiclesForRoute(routeId);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('pictures/:vehicleId')
  async getVehiclePictures(@Param('vehicleId') vehicleId: string) {
    return this.VehicleUseCase.getVehiclePictures(vehicleId);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('details/:vehicleId/seats')
  async getVehicleDetailsSeats(@Param('vehicleId') vehicleId: string) {
    return this.VehicleUseCase.getVehicleDetailsSeats(vehicleId);
  }

  @Get('details/v2/:vehicleId/seats')
  async getVehicleDetailsSeatsV2(@Param('vehicleId') vehicleId: string) {
    return this.VehicleUseCase.getVehicleDetailsSeatsV2(vehicleId);
  }
}
