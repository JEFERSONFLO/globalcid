import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserManagementUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/users/user.management.use-case';
import {
  AdminCompanyCurrent,
  CurrentAdminCompany,
} from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { RolesAdmin } from '../companytenant/subjectToCompany/subject.to.company.controller';
import { UpdateUserBusDto } from 'src/aplication/dtos/panelbus/company-tenant/users/user-management.dto';
import { RequirePermission } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';
import { CreatePanelBusUserDto } from 'src/aplication/dtos/panelbus/user/create-user.dto';
import { CompanyAdminRoleGuard } from 'src/presentation/rest/common/guards/pabelbus/company-admin-role.guard';
import { CompanyUserManagementGuard } from 'src/presentation/rest/common/guards/pabelbus/company-user-management.guard';
import { SseService } from 'src/infrastructure/services/sse/sse-notification.service';

@ApiTags('Panel - Bus - Admin - Usuarios')
@Controller('company/bus/admin/users')
export class UserManagementController {
  constructor(private readonly usemanagementusecase: UserManagementUseCase,
     private readonly sseService: SseService,
  ) { }

  @UseGuards(AdmincompanyTenantJwtGuard, CompanyUserManagementGuard)
  @RequirePermission('admin.changeStatus')
  @Post('disable/enable/:id')
  async DisableEnable(@CurrentAdminCompany() admin: AdminCompanyCurrent, @Param('id') id: string) {
    return this.usemanagementusecase.DisableEnable(admin.id, id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard, CompanyUserManagementGuard)
  @RequirePermission('view_users_admin')
  @Get('all')
  async adminAll(
    @CurrentAdminCompany() admin: any,
    @Query('role') role?: RolesAdmin,
    @Query('page') page = '1',
    @Query('limit') limit = '10'

  ) {
    return this.usemanagementusecase.adminAll(admin.id, Number(page),
      Number(limit), role);
  }

  @UseGuards(AdmincompanyTenantJwtGuard, CompanyUserManagementGuard)
  @RequirePermission('update.admin.users')
  @Put(':id')
  async update(
    @CurrentAdminCompany() admin: AdminCompanyCurrent,
    @Param('id') id: string,
    @Body() data: UpdateUserBusDto,
  ) {
    return this.usemanagementusecase.update(admin.id, id, data);
  }


  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyAdminRoleGuard)
  @RequirePermission('create.admin.users')
  @Post('')
  async create(
    @CurrentAdminCompany() admin: any,
    @Body() createAdminDto: CreatePanelBusUserDto,
  ) {
    return this.usemanagementusecase.create(admin.id, createAdminDto);
  }


  
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('test-notification')
  async testNotification(
    @CurrentAdminCompany() admin: AdminCompanyCurrent,
  ) {

    this.sseService.send("f2847bca-00cf-4ba5-9fa3-184ee2cb37aa", {
      type: 'TEST_NOTIFICATION',
      title: 'Prueba SSE',
      message: 'Hola desde NestJS 🚀',
      date: new Date().toISOString(),
    });

    return {
      ok: true,
      message: 'Notificación enviada',
    };
  }
}
