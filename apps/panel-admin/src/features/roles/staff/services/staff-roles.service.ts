import { api } from "../../../../services/axiosInstance";
import {
  buildStaffRoleQuery,
  type ConfirmMasterTransferPayload,
  type CreateStaffRolePayload,
  type MasterTransferCandidates,
  type RequestMasterTransferPayload,
  type RequestMasterTransferResult,
  type ReplaceStaffRolePermissionsResult,
  type StaffPermissionModule,
  type StaffRoleDetail,
  type StaffRoleFilters,
  type StaffRolesPage,
  type UpdateStaffRolePayload,
} from "../contracts/staff-roles.contract";

const STAFF_ROLES_PATH = "/admin/staff-roles";

export async function listStaffRoles(filters: StaffRoleFilters) {
  const response = await api.get<StaffRolesPage>(STAFF_ROLES_PATH, {
    params: buildStaffRoleQuery(filters),
  });
  return response.data;
}

export async function getStaffRole(id: string) {
  const response = await api.get<StaffRoleDetail>(
    `${STAFF_ROLES_PATH}/${id}`,
  );
  return response.data;
}

export async function getStaffPermissionCatalog() {
  const response = await api.get<StaffPermissionModule[]>(
    `${STAFF_ROLES_PATH}/permissions/catalog`,
  );
  return response.data;
}

export async function createStaffRole(payload: CreateStaffRolePayload) {
  const response = await api.post<StaffRoleDetail>(STAFF_ROLES_PATH, payload);
  return response.data;
}

export async function updateStaffRole(
  id: string,
  payload: UpdateStaffRolePayload,
) {
  const response = await api.patch<StaffRoleDetail>(
    `${STAFF_ROLES_PATH}/${id}`,
    payload,
  );
  return response.data;
}

export async function activateStaffRole(id: string) {
  const response = await api.post<StaffRoleDetail>(
    `${STAFF_ROLES_PATH}/${id}/activate`,
  );
  return response.data;
}

export async function deactivateStaffRole(id: string) {
  const response = await api.post<StaffRoleDetail>(
    `${STAFF_ROLES_PATH}/${id}/deactivate`,
  );
  return response.data;
}

export async function replaceStaffRolePermissions(
  id: string,
  permissionIds: string[],
) {
  const response = await api.put<ReplaceStaffRolePermissionsResult>(
    `${STAFF_ROLES_PATH}/${id}/permissions`,
    { permissionIds },
  );
  return response.data;
}

export async function getMasterTransferCandidates() {
  const response = await api.get<MasterTransferCandidates>(
    `${STAFF_ROLES_PATH}/master-transfer/candidates`,
  );
  return response.data;
}

export async function requestMasterTransfer(
  payload: RequestMasterTransferPayload,
) {
  const response = await api.post<RequestMasterTransferResult>(
    `${STAFF_ROLES_PATH}/master-transfer/request`,
    payload,
  );
  return response.data;
}

export async function confirmMasterTransfer(
  payload: ConfirmMasterTransferPayload,
) {
  const response = await api.post<{ transferred: true }>(
    `${STAFF_ROLES_PATH}/master-transfer/confirm`,
    payload,
  );
  return response.data;
}
