import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AssignPointDto } from 'src/aplication/dtos/app/driver/assign-point.dto';
import { FilterTripsDto } from 'src/aplication/dtos/app/driver/filter-trips.dto';
import { RoutesPreferred } from 'src/aplication/dtos/app/driver/routers.dto';

import { DriverUseCase } from 'src/aplication/use-cases/app/driver/driver/driver.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags("App - Driver")
@Controller('driver')
export class DriverController {
  constructor(private readonly DriverUseCase: DriverUseCase) { }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('valid/status')
  async driverValidStatus(@CurrentAccount() account: any) {
    return this.DriverUseCase.driverValid(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('history/trips')
  async historyTrips(
    @CurrentAccount() account: { id: string },
    @Query() filters: FilterTripsDto,
  ) {
    return this.DriverUseCase.historyTrip(account.id, filters);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('fare-per-seat')
  async getFarePerSeat(@CurrentAccount() account: { id: string }) {
    return this.DriverUseCase.currentFarePerSeat(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Patch('fare-per-seat')
  async setFarePerSeat(
    @CurrentAccount() account: { id: string },
    @Body() data: { farePerSeat: number },
  ) {
    return this.DriverUseCase.setFarePerSeat(account.id, data?.farePerSeat);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get(':id')
  async driverDetails(
    @CurrentAccount() account: any,
    @Param('id') idDriver: string,
  ) {
    return this.DriverUseCase.driverDetails(idDriver, account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('/routes/Me')
  async myroutes(@CurrentAccount() account: any) {
    return this.DriverUseCase.routestMe(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('/routes/RoutePreferred')
  async myroutesPreferred(
    @CurrentAccount() account: any,
    @Body() data: RoutesPreferred
  ) {
    return this.DriverUseCase.RoutePreferred(account.id, data);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('assign/point')
  async assignpoint(
    @CurrentAccount() account: any,
    @Body() data: AssignPointDto
  ) {
    return this.DriverUseCase.assignpoint(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('point/:id')
  async getpoint(
    @CurrentAccount() account: any,
    @Param('id') routeId: string
  ) {
    return this.DriverUseCase.getpoint(account.id, routeId);
  }


  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('profile/me')
  async driverme(
    @CurrentAccount() account: any,
  ) {
    return this.DriverUseCase.driverme(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('seat/me')
  async seatMe(
    @CurrentAccount() account: any,
  ) {
    return this.DriverUseCase.seatMe(account.id);
  }

}
