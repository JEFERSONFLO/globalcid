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

  create(dto: CreateStaffRoleDto) {
    return this.repository.create(dto);
  }

  update(id: string, dto: UpdateStaffRoleDto) {
    return this.repository.update(id, dto);
  }

  activate(id: string) {
    return this.repository.activate(id);
  }

  deactivate(id: string) {
    return this.repository.deactivate(id);
  }

  replacePermissions(id: string, dto: ReplaceStaffRolePermissionsDto) {
    return this.repository.replacePermissions(id, dto);
  }

  async listTransferCandidates(actor: AdminAuthContext) {
    this.assertMaster(actor);
    return this.repository.listTransferCandidates(actor.id);
  }

  async requestMasterTransfer(
    actor: AdminAuthContext,
    dto: RequestMasterRoleTransferDto,
  ) {
    this.assertMaster(actor);
    return this.repository.requestMasterTransfer(actor.id, dto);
  }

  async confirmMasterTransfer(
    actor: AdminAuthContext,
    dto: ConfirmMasterRoleTransferDto,
  ) {
    this.assertMaster(actor);
    return this.repository.confirmMasterTransfer(actor.id, dto);
  }

  private assertMaster(actor: AdminAuthContext) {
    if (actor.role.name !== 'Administrador') {
      throw new ForbiddenException('MASTER_ROLE_REQUIRED');
    }
  }
}
