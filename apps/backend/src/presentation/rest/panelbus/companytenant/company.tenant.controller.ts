import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  CompanyType,
  ReservationStatus,
  TravelType,
  VehicleTypeCompany,
} from 'generated/prisma/client';

import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import { UpdateCompanyDto } from 'src/aplication/dtos/panelbus/company-tenant/update-company.dto';
import { CompanyTenantUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/companyTenant.use-case';

import { SubjectToCompanyUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/subjectToCompany/subjectToCompany.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { CurrentAdminCompanyUserComun } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Panel - Bus - SN -TYPE')
@Controller('CompanyTenant')
export class CompanyTenantController {
  constructor(
    private readonly companyTenantUseCase: CompanyTenantUseCase,
    private readonly subjecttocompanyUseCase: SubjectToCompanyUseCase,
  ) {}
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('Tenant/:type/:routeId')
  async findAll(
    @CurrentAccount() account: any,
    @Param('type') type: CompanyType,
    @Param('routeId') routeId: string,
  ) {
    return this.companyTenantUseCase.findAll(account.id, type, routeId);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('buses/:id/:date/:routeId/:travelType/:vehicleTypeCompany')
  async listBus(
    @CurrentAccount() account: any,
    @Param('id') id: string,
    @Param('date') date: string,
    @Param('routeId') routeId: string,
    @Param('travelType') travelType?: TravelType,
    @Param('vehicleTypeCompany') vehicleTypeCompany?: VehicleTypeCompany,
  ) {
    return this.companyTenantUseCase.listBus(
      account.id,
      id,
      date,
      routeId,
      travelType,
      vehicleTypeCompany,
    );
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('indepentiende/:id/:date/:routeId')
  async liscars(
    @CurrentAccount() account: any,
    @Param('id') id: string,
    @Param('date') date: string,
    @Param('routeId') routeId: string,
  ) {
    return this.companyTenantUseCase.liscars(account.id, id, date, routeId);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('seats/Clients/:busId')
  async seatsClient(@CurrentAccount() accountId: any, @Param('busId') busId: string) {
    return this.subjecttocompanyUseCase.seatsClient(accountId.id, busId);
  }

  @Get('seats/Clients/V2/:busId')
  async seatsClientV2(@Param('busId') busId: string) {
    return this.subjecttocompanyUseCase.seatsClientV2(busId);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('reservation/company')
  async reservationcompany(@CurrentAccount() accountId: any, @Body() data: ConfirmReservationDto) {
    return this.subjecttocompanyUseCase.reservationcompany(accountId.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('reservation/:idReservation')
  async reservationcompanyID(
    @CurrentAccount() accountId: any,
    @Param('idReservation') idReservation: string,
  ) {
    return this.subjecttocompanyUseCase.reservationcompanyId(accountId.id, idReservation);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('reservation/all/history')
  async reservationHistory(
    @CurrentAccount() accountId: any,
    @Query('status') status?: ReservationStatus,
    @Query('page') page: number = 1,
    @Query('perPage') perPage: number = 10,
  ) {
    return this.subjecttocompanyUseCase.reservationHistory(accountId.id, status, page, perPage);
  }
}
