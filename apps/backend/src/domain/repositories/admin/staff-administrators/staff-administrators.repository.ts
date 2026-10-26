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
    actorId: string,
    roleId: string,
    dto: ReplaceStaffRolePermissionsDto,
    context?: { ipAddress?: string; userAgent?: string },
  ): Promise<StaffRolePermissionsResponse>;
  findOne(id: string): Promise<StaffAdministratorSummary>;
  create(actorId: string, dto: CreateStaffAdministratorDto, context?: { ipAddress?: string; userAgent?: string }): Promise<StaffAdministratorSummary>;
  update(actorId: string, id: string, dto: UpdateStaffAdministratorDto, context?: { ipAddress?: string; userAgent?: string }): Promise<StaffAdministratorSummary>;
  changeRole(
    actorId: string,
    id: string,
    dto: ChangeStaffAdministratorRoleDto,
  ): Promise<{ id: string; role: StaffAdministratorRole }>;
  suspend(actorId: string, id: string): Promise<{ id: string; status: 'Suspended' }>;
  delete(actorId: string, id: string): Promise<{ id: string; status: 'Deleted' }>;
  reactivate(
    actorId: string,
    id: string,
    dto: ReactivateStaffAdministratorDto,
  ): Promise<{
    id: string;
    status: 'Active';
    role: StaffAdministratorRole;
  }>;
}
