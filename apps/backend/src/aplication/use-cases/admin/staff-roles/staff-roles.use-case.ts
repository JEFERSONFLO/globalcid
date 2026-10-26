import { Injectable } from '@nestjs/common';
import { ForbiddenException } from '@nestjs/common';
import {
  CreateStaffRoleDto,
  ReplaceStaffRolePermissionsDto,
  StaffRoleListQuery,
  UpdateStaffRoleDto,
} from 'src/aplication/dtos/admin/staff-roles/staff-role.dto';
import { StaffRolesRepository } from 'src/domain/repositories/admin/staff-roles/staff-roles.repository';
import {
  ConfirmMasterRoleTransferDto,
  RequestMasterRoleTransferDto,
} from 'src/aplication/dtos/admin/staff-roles/master-transfer.dto';
import { AdminAuthContext } from 'src/presentation/rest/common/guards/admin/admin-auth-context';

@Injectable()
export class StaffRolesUseCase {
  constructor(private readonly repository: StaffRolesRepository) {}

  list(query: StaffRoleListQuery) {
    return this.repository.list(query);
  }

  findOne(id: string) {
    return this.repository.findOne(id);
  }

  permissionCatalog() {
    return this.repository.permissionCatalog();
  }

  create(actorId: string, dto: CreateStaffRoleDto, context = {}) {
    return this.repository.create(actorId, dto, context);
  }

  update(actorId: string, id: string, dto: UpdateStaffRoleDto, context = {}) {
    return this.repository.update(actorId, id, dto, context);
  }

  activate(actorId: string, id: string, context = {}) {
    return this.repository.activate(actorId, id, context);
  }

  deactivate(actorId: string, id: string, context = {}) {
    return this.repository.deactivate(actorId, id, context);
  }

  replacePermissions(actorId: string, id: string, dto: ReplaceStaffRolePermissionsDto, context = {}) {
    return this.repository.replacePermissions(actorId, id, dto, context);
  }

  async listTransferCandidates(actor: AdminAuthContext) {
    this.assertMaster(actor);
    return this.repository.listTransferCandidates(actor.id);
  }

  async requestMasterTransfer(
    actor: AdminAuthContext,
    dto: RequestMasterRoleTransferDto,
    context: { ipAddress?: string; userAgent?: string } = {},
  ) {
    this.assertMaster(actor);
    return this.repository.requestMasterTransfer(actor.id, dto, context);
  }

  async confirmMasterTransfer(
    actor: AdminAuthContext,
    dto: ConfirmMasterRoleTransferDto,
    context: { ipAddress?: string; userAgent?: string } = {},
  ) {
    this.assertMaster(actor);
    return this.repository.confirmMasterTransfer(actor.id, dto, context);
  }

  private assertMaster(actor: AdminAuthContext) {
    if (actor.role.name !== 'Administrador') {
      throw new ForbiddenException('MASTER_ROLE_REQUIRED');
    }
  }
}
