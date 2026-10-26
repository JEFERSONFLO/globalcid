import {
  CreateStaffRoleDto,
  ReplaceStaffRolePermissionsDto,
  ReplaceStaffRolePermissionsResult,
  StaffPermissionModule,
  StaffRoleDetail,
  StaffRoleListQuery,
  StaffRolesPage,
  UpdateStaffRoleDto,
} from 'src/aplication/dtos/admin/staff-roles/staff-role.dto';
import {
  ConfirmMasterRoleTransferDto,
  MasterTransferCandidates,
  MasterTransferRequestResult,
  RequestMasterRoleTransferDto,
} from 'src/aplication/dtos/admin/staff-roles/master-transfer.dto';

export abstract class StaffRolesRepository {
  abstract list(query: StaffRoleListQuery): Promise<StaffRolesPage>;
  abstract findOne(id: string): Promise<StaffRoleDetail>;
  abstract permissionCatalog(): Promise<StaffPermissionModule[]>;
  abstract create(dto: CreateStaffRoleDto): Promise<StaffRoleDetail>;
  abstract update(id: string, dto: UpdateStaffRoleDto): Promise<StaffRoleDetail>;
  abstract activate(id: string): Promise<StaffRoleDetail>;
  abstract deactivate(id: string): Promise<StaffRoleDetail>;
  abstract replacePermissions(
    id: string,
    dto: ReplaceStaffRolePermissionsDto,
  ): Promise<ReplaceStaffRolePermissionsResult>;
  abstract listTransferCandidates(
    actorId: string,
  ): Promise<MasterTransferCandidates>;
  abstract requestMasterTransfer(
    actorId: string,
    dto: RequestMasterRoleTransferDto,
  ): Promise<MasterTransferRequestResult>;
  abstract confirmMasterTransfer(
    actorId: string,
    dto: ConfirmMasterRoleTransferDto,
  ): Promise<{ transferred: true }>;
}
