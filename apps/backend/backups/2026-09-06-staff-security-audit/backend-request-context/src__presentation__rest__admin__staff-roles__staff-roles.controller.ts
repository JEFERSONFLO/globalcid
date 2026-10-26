import {
  Controller,
  Get,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  Put,
  Body,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  CreateStaffRoleDto,
  ListStaffRolesQueryDto,
  ReplaceStaffRolePermissionsDto,
  UpdateStaffRoleDto,
} from 'src/aplication/dtos/admin/staff-roles/staff-role.dto';
import { StaffRolesUseCase } from 'src/aplication/use-cases/admin/staff-roles/staff-roles.use-case';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';
import {
  ConfirmMasterRoleTransferDto,
  RequestMasterRoleTransferDto,
} from 'src/aplication/dtos/admin/staff-roles/master-transfer.dto';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminAuthContext } from 'src/presentation/rest/common/guards/admin/admin-auth-context';

@ApiTags('Panel - Admin - Staff Roles')
@Controller('admin/staff-roles')
export class StaffRolesController {
  constructor(private readonly useCase: StaffRolesUseCase) {}

  @AdminAuthorized('view_roles')
  @Get()
  list(@Query() query: ListStaffRolesQueryDto) {
    return this.useCase.list(query);
  }

  @AdminAuthorized('view_roles')
  @Get('permissions/catalog')
  permissionCatalog() {
    return this.useCase.permissionCatalog();
  }

  @AdminAuthorized('transfer_master_role')
  @Get('master-transfer/candidates')
  transferCandidates(@CurrentAdmin() actor: AdminAuthContext) {
    return this.useCase.listTransferCandidates(actor);
  }

  @AdminAuthorized('transfer_master_role')
  @Post('master-transfer/request')
  requestMasterTransfer(
    @CurrentAdmin() actor: AdminAuthContext,
    @Body() dto: RequestMasterRoleTransferDto,
  ) {
    return this.useCase.requestMasterTransfer(actor, dto);
  }

  @AdminAuthorized('transfer_master_role')
  @Post('master-transfer/confirm')
  confirmMasterTransfer(
    @CurrentAdmin() actor: AdminAuthContext,
    @Body() dto: ConfirmMasterRoleTransferDto,
  ) {
    return this.useCase.confirmMasterTransfer(actor, dto);
  }

  @AdminAuthorized('create_roles')
  @Post()
  create(@CurrentAdmin() actor: AdminAuthContext, @Body() dto: CreateStaffRoleDto) {
    return this.useCase.create(actor.id, dto);
  }

  @AdminAuthorized('toggle_roles')
  @Post(':id/activate')
  activate(@CurrentAdmin() actor: AdminAuthContext, @Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.activate(actor.id, id);
  }

  @AdminAuthorized('toggle_roles')
  @Post(':id/deactivate')
  deactivate(@CurrentAdmin() actor: AdminAuthContext, @Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.deactivate(actor.id, id);
  }

  @AdminAuthorized('manage_role_permissions')
  @Put(':id/permissions')
  replacePermissions(
    @CurrentAdmin() actor: AdminAuthContext,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReplaceStaffRolePermissionsDto,
  ) {
    return this.useCase.replacePermissions(actor.id, id, dto);
  }

  @AdminAuthorized('update_roles')
  @Patch(':id')
  update(
    @CurrentAdmin() actor: AdminAuthContext,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStaffRoleDto,
  ) {
    return this.useCase.update(actor.id, id, dto);
  }

  @AdminAuthorized('view_roles')
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.findOne(id);
  }
}
