import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  ChangeStaffAdministratorRoleDto,
  CreateStaffAdministratorDto,
  ListStaffAdministratorsQueryDto,
  ReactivateStaffAdministratorDto,
  UpdateStaffAdministratorDto,
} from 'src/aplication/dtos/admin/staff-administrators/staff-administrator.dto';
import { ReplaceStaffRolePermissionsDto } from 'src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto';
import { StaffAdministratorsUseCase } from 'src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminAuthContext } from 'src/presentation/rest/common/guards/admin/admin-auth-context';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';
import { ApiTags } from '@nestjs/swagger';
@ApiTags('Panel - Admin - staff-administrators')
@Controller('admin/staff-administrators')
export class StaffAdministratorsController {
  constructor(private readonly useCase: StaffAdministratorsUseCase) {}

  @AdminAuthorized('view_admin')
  @Get()
  list(@Query() query: ListStaffAdministratorsQueryDto) {
    return this.useCase.list(query);
  }

  @AdminAuthorized('view_admin')
  @Get('roles')
  listRoles() {
    return this.useCase.listRoles();
  }

  @AdminAuthorized('view_permissions')
  @Get('roles/:roleId/permissions')
  getRolePermissions(@Param('roleId', ParseUUIDPipe) roleId: string) {
    return this.useCase.getRolePermissions(roleId);
  }

  @AdminAuthorized('manage_admin_permissions')
  @Put('roles/:roleId/permissions')
  replaceRolePermissions(
    @CurrentAdmin() actor: AdminAuthContext,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Body() dto: ReplaceStaffRolePermissionsDto, @Req() request: Request,
  ) {
    return this.useCase.replaceRolePermissions(actor.id, roleId, dto, { ipAddress: request.ip, userAgent: request.get('user-agent') });
  }

  @AdminAuthorized('add_admin')
  @Post()
  create(@CurrentAdmin() actor: AdminAuthContext, @Body() dto: CreateStaffAdministratorDto, @Req() request: Request) {
    return this.useCase.create(actor.id, dto, { ipAddress: request.ip, userAgent: request.get('user-agent') });
  }

  @AdminAuthorized('suspend_admin')
  @Post(':id/suspend')
  suspend(@CurrentAdmin() actor: AdminAuthContext, @Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.suspend(actor.id, id);
  }

  @AdminAuthorized('reactivate_admin')
  @Post(':id/reactivate')
  reactivate(
    @CurrentAdmin() actor: AdminAuthContext,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReactivateStaffAdministratorDto,
  ) {
    return this.useCase.reactivate(actor.id, id, dto);
  }

  @AdminAuthorized('change_admin_role')
  @Patch(':id/role')
  changeRole(
    @CurrentAdmin() actor: AdminAuthContext,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeStaffAdministratorRoleDto,
  ) {
    return this.useCase.changeRole(actor.id, id, dto);
  }

  @AdminAuthorized('delete_admin')
  @Delete(':id')
  delete(@CurrentAdmin() actor: AdminAuthContext, @Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.delete(actor.id, id);
  }

  @AdminAuthorized('update_admin')
  @Patch(':id')
  update(
    @CurrentAdmin() actor: AdminAuthContext,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStaffAdministratorDto, @Req() request: Request,
  ) {
    return this.useCase.update(actor.id, id, dto, { ipAddress: request.ip, userAgent: request.get('user-agent') });
  }

  @AdminAuthorized('view_admin')
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.findOne(id);
  }
}
