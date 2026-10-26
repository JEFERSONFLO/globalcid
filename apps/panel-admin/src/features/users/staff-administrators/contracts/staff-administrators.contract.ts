export type StaffAdministratorStatus =
  | "Active"
  | "Suspended"
  | "Deleted"
  | "PENDING"
  | "Inactive";

export interface StaffAdministratorFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: StaffAdministratorStatus;
  roleId?: string;
}

export interface StaffAdministratorRole {
  id: string;
  name: string;
}

export interface StaffAdministrator {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: StaffAdministratorStatus;
  role: StaffAdministratorRole;
  lastLogin: string | null;
  createdAt: string;
}

export interface StaffAdministratorListResponse {
  data: StaffAdministrator[];
  meta: {
    total: number;
    page: number;
    limit: number;
    lastPage: number;
  };
}

export interface CreateStaffAdministratorPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  staffRoleId: string;
}

export interface CreateStaffAdministratorValues
  extends CreateStaffAdministratorPayload {
  [field: string]: unknown;
}

export interface UpdateStaffAdministratorPayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface ChangeStaffAdministratorRolePayload {
  staffRoleId: string;
}

export type ReactivateStaffAdministratorPayload =
  ChangeStaffAdministratorRolePayload;

export interface ReplaceStaffRolePermissionsPayload {
  permissionIds: string[];
}

export interface StaffRolePermission {
  id: string;
  key: string;
  name: string;
  description: string;
  assigned: boolean;
}

export interface StaffRolePermissionModule {
  id: string;
  key: string;
  name: string;
  permissions: StaffRolePermission[];
}

export interface StaffRolePermissionsResponse {
  role: StaffAdministratorRole;
  affectedActiveAccounts: number;
  modules: StaffRolePermissionModule[];
}

export interface StaffAdministratorActions {
  canEdit: boolean;
  canChangeRole: boolean;
  canSuspend: boolean;
  canDelete: boolean;
  canReactivate: boolean;
}

export interface StaffAdministratorProfileActionState {
  profile: { id: string } | null | undefined;
  loading: boolean;
  failed: boolean;
}

export type StaffAdministratorPermission = string | { key: string };

export function buildStaffAdministratorQuery(
  filters: StaffAdministratorFilters,
): URLSearchParams {
  const query = new URLSearchParams();

  if (filters.page !== undefined) {
    query.set("page", String(filters.page));
  }
  if (filters.limit !== undefined) {
    query.set("limit", String(filters.limit));
  }

  const search = filters.search?.trim();
  if (search) {
    query.set("search", search);
  }
  if (filters.status) {
    query.set("status", filters.status);
  }

  const roleId = filters.roleId?.trim();
  if (roleId) {
    query.set("roleId", roleId);
  }

  return query;
}

export function buildCreateStaffAdministratorPayload(
  values: CreateStaffAdministratorValues,
): CreateStaffAdministratorPayload {
  const payload: CreateStaffAdministratorPayload = {
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    password: values.password,
    confirmPassword: values.confirmPassword,
    staffRoleId: values.staffRoleId,
  };

  const phone = values.phone?.trim();
  if (phone) {
    payload.phone = phone;
  }

  return payload;
}

export function getStaffAdministratorActions(
  currentId: string | null | undefined,
  target: Pick<StaffAdministrator, "id" | "status">,
  permissions: readonly StaffAdministratorPermission[],
): StaffAdministratorActions {
  if (!currentId) {
    return {
      canEdit: false,
      canChangeRole: false,
      canSuspend: false,
      canDelete: false,
      canReactivate: false,
    };
  }

  const permissionKeys = new Set(
    permissions.map((permission) =>
      typeof permission === "string" ? permission : permission.key,
    ),
  );
  const isActive = target.status === "Active";
  const isCurrentAccount = currentId === target.id;
  const canReactivateStatus =
    target.status === "Suspended" || target.status === "Deleted";

  return {
    canEdit: isActive && permissionKeys.has("update_admin"),
    canChangeRole:
      isActive &&
      !isCurrentAccount &&
      permissionKeys.has("change_admin_role"),
    canSuspend:
      isActive && !isCurrentAccount && permissionKeys.has("suspend_admin"),
    canDelete:
      isActive && !isCurrentAccount && permissionKeys.has("delete_admin"),
    canReactivate:
      canReactivateStatus && permissionKeys.has("reactivate_admin"),
  };
}

export function getStaffAdministratorActionsForProfile(
  profileState: StaffAdministratorProfileActionState,
  target: Pick<StaffAdministrator, "id" | "status">,
  permissions: readonly StaffAdministratorPermission[],
): StaffAdministratorActions {
  const currentProfile =
    profileState.loading || profileState.failed
      ? undefined
      : profileState.profile;
  return getStaffAdministratorActions(currentProfile?.id, target, permissions);
}

export function canReactivateWithRole(
  roleId: string | null | undefined,
): boolean {
  return Boolean(roleId?.trim());
}

export function isAssignableStaffRole(role: StaffAdministratorRole): boolean {
  return role.name !== "Suspendido";
}
