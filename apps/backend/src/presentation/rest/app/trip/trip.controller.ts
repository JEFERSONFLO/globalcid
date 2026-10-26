import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ReservationStatus, RideStatus } from 'generated/prisma/client';
import { RunTripDto } from 'src/aplication/dtos/app/trip/runtrip.dto';
import { TripDetailsDto, VehiclePhotosDto } from 'src/aplication/dtos/app/trip/tripdetails.dto';
import { TripUseCase } from 'src/aplication/use-cases/app/trip/Trip.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags( 'Aplication - Trip - Management')
@Controller('Trip')
export class TripController {
  constructor(private readonly tripUseCase: TripUseCase) { }

  @Get()
  async findAll() {
    return await this.tripUseCase.findAll();
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('history-my-trips')
  @ApiQuery({ name: 'status', enum: ReservationStatus, required: false })
  @ApiQuery({ name: 'rideStatus', enum: RideStatus, required: false })
  async mytrips(
    @CurrentAccount() account: any,
    @Query('status') status?: ReservationStatus,
    @Query('rideStatus') rideStatus?: RideStatus,
  ) {
    return await this.tripUseCase.mytrips(account.id, status, rideStatus);
  }
  


  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('run')
  async runTrip(@CurrentAccount() accountId: any, @Body() data: RunTripDto) {
    return this.tripUseCase.runTrip(accountId.id, data);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('completed')
  async completed(@CurrentAccount() accountId: any, @Body() data: RunTripDto) {
    return this.tripUseCase.completed(accountId.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: TripDetailsDto })
  @Post('client/details')
  async clientTripDetails(
    @CurrentAccount() account: { id: string },
    @Body() data: TripDetailsDto,
  ) {
    return this.tripUseCase.clientTripdetails(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: TripDetailsDto })
  @Post('driver/details')
  async driverTripDetails(
    @CurrentAccount() account: { id: string },
    @Body() data: TripDetailsDto,
  ) {
    return this.tripUseCase.driverTripdetails(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: TripDetailsDto })
  @Post('history/trip/details')
  async historyTripDetails(
    @CurrentAccount() account: { id: string },
    @Body() data: TripDetailsDto,
  ) {
    return this.tripUseCase.historyTripDetails(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: VehiclePhotosDto })
  @Post('vehicles/photo')
  async vehiclesPhotos(
    @CurrentAccount() account: { id: string },
    @Body() data: VehiclePhotosDto,
  ) {
    return this.tripUseCase.vehiclesPhotos(account.id, data);
  }
}
