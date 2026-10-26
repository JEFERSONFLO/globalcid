import {
  ChangeStaffAdministratorRoleDto,
  CreateStaffAdministratorDto,
  ReactivateStaffAdministratorDto,
  StaffAdministratorListQuery,
  StaffAdministratorListResult,
  StaffAdministratorRole,
  StaffAdministratorSummary,
  UpdateStaffAdministratorDto,
} from 'src/aplication/dtos/admin/staff-administrators/staff-administrator.dto';
import {
  ReplaceStaffRolePermissionsDto,
  StaffRolePermissionsResponse,
} from 'src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto';

export interface StaffAdministratorsRepository {
  list(query: StaffAdministratorListQuery): Promise<StaffAdministratorListResult>;
  listRoles(): Promise<StaffAdministratorRole[]>;
  getRolePermissions(roleId: string): Promise<StaffRolePermissionsResponse>;
  replaceRolePermissions(
    roleId: string,
    dto: ReplaceStaffRolePermissionsDto,
  ): Promise<StaffRolePermissionsResponse>;
  findOne(id: string): Promise<StaffAdministratorSummary>;
  create(dto: CreateStaffAdministratorDto): Promise<StaffAdministratorSummary>;
  update(id: string, dto: UpdateStaffAdministratorDto): Promise<StaffAdministratorSummary>;
  changeRole(
    actorId: string,
    id: string,
    dto: ChangeStaffAdministratorRoleDto,
  ): Promise<{ id: string; role: StaffAdministratorRole }>;
  suspend(actorId: string, id: string): Promise<{ id: string; status: 'Suspended' }>;
  delete(actorId: string, id: string): Promise<{ id: string; status: 'Deleted' }>;
  reactivate(
    id: string,
    dto: ReactivateStaffAdministratorDto,
  ): Promise<{
    id: string;
    status: 'Active';
    role: StaffAdministratorRole;
  }>;
}
