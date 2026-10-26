import { api } from "../../../../services/axiosInstance";
import {
  buildStaffAdministratorQuery,
  type ChangeStaffAdministratorRolePayload,
  type CreateStaffAdministratorPayload,
  type ReactivateStaffAdministratorPayload,
  type ReplaceStaffRolePermissionsPayload,
  type StaffAdministrator,
  type StaffAdministratorFilters,
  type StaffAdministratorListResponse,
  type StaffAdministratorRole,
  type StaffRolePermissionsResponse,
  type UpdateStaffAdministratorPayload,
} from "../contracts/staff-administrators.contract";

const STAFF_ADMINISTRATORS_PATH = "/admin/staff-administrators";

export async function list(
  filters: StaffAdministratorFilters,
): Promise<StaffAdministratorListResponse> {
  const response = await api.get<StaffAdministratorListResponse>(
    STAFF_ADMINISTRATORS_PATH,
    { params: buildStaffAdministratorQuery(filters) },
  );
  return response.data;
}

export async function detail(id: string): Promise<StaffAdministrator> {
  const response = await api.get<StaffAdministrator>(
    `${STAFF_ADMINISTRATORS_PATH}/${id}`,
  );
  return response.data;
}

export async function roles(): Promise<StaffAdministratorRole[]> {
  const response = await api.get<StaffAdministratorRole[]>(
    `${STAFF_ADMINISTRATORS_PATH}/roles`,
  );
  return response.data;
}

export async function create(
  payload: CreateStaffAdministratorPayload,
): Promise<StaffAdministrator> {
  const response = await api.post<StaffAdministrator>(
    STAFF_ADMINISTRATORS_PATH,
    payload,
  );
  return response.data;
}

export async function update(
  id: string,
  payload: UpdateStaffAdministratorPayload,
): Promise<StaffAdministrator> {
  const response = await api.patch<StaffAdministrator>(
    `${STAFF_ADMINISTRATORS_PATH}/${id}`,
    payload,
  );
  return response.data;
}

export async function changeRole(
  id: string,
  payload: ChangeStaffAdministratorRolePayload,
): Promise<{ id: string; role: StaffAdministratorRole }> {
  const response = await api.patch<{
    id: string;
    role: StaffAdministratorRole;
  }>(`${STAFF_ADMINISTRATORS_PATH}/${id}/role`, payload);
  return response.data;
}

export async function suspend(
  id: string,
): Promise<{ id: string; status: "Suspended" }> {
  const response = await api.post<{ id: string; status: "Suspended" }>(
    `${STAFF_ADMINISTRATORS_PATH}/${id}/suspend`,
  );
  return response.data;
}

export async function remove(
  id: string,
): Promise<{ id: string; status: "Deleted" }> {
  const response = await api.delete<{ id: string; status: "Deleted" }>(
    `${STAFF_ADMINISTRATORS_PATH}/${id}`,
  );
  return response.data;
}

export async function reactivate(
  id: string,
  payload: ReactivateStaffAdministratorPayload,
): Promise<{
  id: string;
  status: "Active";
  role: StaffAdministratorRole;
}> {
  const response = await api.post<{
    id: string;
    status: "Active";
    role: StaffAdministratorRole;
  }>(`${STAFF_ADMINISTRATORS_PATH}/${id}/reactivate`, payload);
  return response.data;
}

export async function getRolePermissions(
  roleId: string,
): Promise<StaffRolePermissionsResponse> {
  const response = await api.get<StaffRolePermissionsResponse>(
    `${STAFF_ADMINISTRATORS_PATH}/roles/${roleId}/permissions`,
  );
  return response.data;
}

export async function replaceRolePermissions(
  roleId: string,
  payload: ReplaceStaffRolePermissionsPayload,
): Promise<StaffRolePermissionsResponse> {
  const response = await api.put<StaffRolePermissionsResponse>(
    `${STAFF_ADMINISTRATORS_PATH}/roles/${roleId}/permissions`,
    payload,
  );
  return response.data;
}

export const staffAdministratorsService = {
  list,
  detail,
  roles,
  create,
  update,
  changeRole,
  suspend,
  remove,
  reactivate,
  getRolePermissions,
  replaceRolePermissions,
};
