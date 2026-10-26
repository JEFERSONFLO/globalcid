import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  CreateServiceDto
} from 'src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case';
import { SubjectToCompanyUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/subjectToCompany/subjectToCompany.use-case';

import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyBusPermissionGuard } from 'src/presentation/rest/common/guards/pabelbus/company-bus-permission.guard';
import { RequirePermission } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';

@ApiTags('Panel - Bus - Management - Vehicle')
@ApiBearerAuth()
@Controller('Subjecttocompany')
export class SubjecttocompanyController {
  constructor(private readonly subjecttocompanyUseCase: SubjectToCompanyUseCase) { }

  @Get()
  async findAll() {
    return 'Subjecttocompany';
  }

  @RequirePermission('manage_bus_services')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
  @Post('crete/service')
  async createService(@CurrentAdminCompany() admin: any, @Body() data: CreateServiceDto) {
    return this.subjecttocompanyUseCase.createService(admin.id, data);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('seats/:busId')
  async seats(@CurrentAdminCompany() admin: any, @Param('busId') busId: string) {
    return this.subjecttocompanyUseCase.seats(admin.id, busId);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('list/services')
  async listServices(@CurrentAdminCompany() admin: any) {
    return this.subjecttocompanyUseCase.listServices(admin.id);
  }

  @RequirePermission('view_buses')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
  @Get('list/buses')
  async listBuses(@CurrentAdminCompany() admin: any, @Query('routeId') routeId?: string) {
    return this.subjecttocompanyUseCase.listBuses(admin.id, routeId);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('reservation/all')
  async reservationAll(
    @CurrentAdminCompany() admin: any,
    @Query('status') status?: ReservationStatusSP,
  ) {
    return this.subjecttocompanyUseCase.reservationAll(admin.id, status);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('roles/admin')
  async roles(@CurrentAdminCompany() admin: any) {
    return this.subjecttocompanyUseCase.roles(admin.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('connect/valid')
  async getconnectvalid(@CurrentAdminCompany() admin: any) {
    return this.subjecttocompanyUseCase.getconnectvalid(admin.id);
  }
}
export type RolesAdmin = 'ADMIN' | 'SUBADMIN' | 'COLLABORATOR';
// EXPIRED es un filtro de consulta derivado, no un estado persistido en Prisma.
export type ReservationStatusSP = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'DENIED' | 'EXPIRED' | 'ALL';
