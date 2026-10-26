import { Injectable } from '@nestjs/common';
import {
  ChangeStaffAdministratorRoleDto,
  CreateStaffAdministratorDto,
  ReactivateStaffAdministratorDto,
  StaffAdministratorListQuery,
  UpdateStaffAdministratorDto,
} from 'src/aplication/dtos/admin/staff-administrators/staff-administrator.dto';
import { ReplaceStaffRolePermissionsDto } from 'src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto';
import { StaffAdministratorsRepository } from 'src/domain/repositories/admin/staff-administrators/staff-administrators.repository';
import { PrismaStaffAdministratorsRepository } from 'src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository';

@Injectable()
export class StaffAdministratorsUseCase implements StaffAdministratorsRepository {
  constructor(private readonly repository: PrismaStaffAdministratorsRepository) {}

  list(query: StaffAdministratorListQuery) {
    return this.repository.list(query);
  }

  listRoles() {
    return this.repository.listRoles();
  }

  getRolePermissions(roleId: string) {
    return this.repository.getRolePermissions(roleId);
  }

  replaceRolePermissions(actorId: string, roleId: string, dto: ReplaceStaffRolePermissionsDto, context = {}) {
    return this.repository.replaceRolePermissions(actorId, roleId, dto, context);
  }

  findOne(id: string) {
    return this.repository.findOne(id);
  }

  create(actorId: string, dto: CreateStaffAdministratorDto, context = {}) {
    return this.repository.create(actorId, dto, context);
  }

  update(actorId: string, id: string, dto: UpdateStaffAdministratorDto, context = {}) {
    return this.repository.update(actorId, id, dto, context);
  }

  changeRole(actorId: string, id: string, dto: ChangeStaffAdministratorRoleDto) {
    return this.repository.changeRole(actorId, id, dto);
  }

  suspend(actorId: string, id: string) {
    return this.repository.suspend(actorId, id);
  }

  delete(actorId: string, id: string) {
    return this.repository.delete(actorId, id);
  }

  reactivate(actorId: string, id: string, dto: ReactivateStaffAdministratorDto) {
    return this.repository.reactivate(actorId, id, dto);
  }
}
