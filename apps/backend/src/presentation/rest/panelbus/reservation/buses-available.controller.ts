import {
  Body,
  Controller,
  Delete,
  Get,
  Module,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateAvailable, UpdateAvailable } from 'src/aplication/dtos/admin/bus-availability.dto';
import { BusesAvailableUseCase } from 'src/aplication/use-cases/panelbus/reservation/buses-available.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
@ApiTags('Panel - Bus - reservation')
@Controller('comapany/reservation')
export class BusesAvailableController {
  constructor(private readonly busesavailableUsecase: BusesAvailableUseCase) {}

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('bus/reservations/available')
  async busreservationavailable(
    @CurrentAdminCompany() admin: any,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.busesavailableUsecase.busreservationavailable(
      admin.id,
      Number(page),
      Number(limit),
    );
  }
  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('bus/create/reservations/available')
  async busrecreateservationavailable(
    @CurrentAdminCompany() admin: any,
    @Body() data: CreateAvailable,
  ) {
    return this.busesavailableUsecase.busrecreateservationavailable(admin.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Put('bus/edit/reservations/available/:id')
  async busreditteservationavailable(
    @CurrentAdminCompany() admin: any,
    @Body() data: UpdateAvailable,
    @Param('id') id: string,
  ) {
    return this.busesavailableUsecase.busreditteservationavailable(admin.id, data, id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Delete('bus/delete/reservations/available/:id')
  async busrdeleteteservationavailable(@CurrentAdminCompany() admin: any, @Param('id') id: string) {
    return this.busesavailableUsecase.busrdeleteteservationavailable(admin.id, id);
  }
}
