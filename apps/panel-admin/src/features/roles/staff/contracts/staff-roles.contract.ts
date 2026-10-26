export type StaffRoleStatusFilter = "active" | "inactive";

export interface StaffRoleFilters {
  page: number;
  limit: number;
  search?: string;
  status?: StaffRoleStatusFilter;
}

export interface StaffRoleSummary {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isProtected: boolean;
  permissionCount: number;
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StaffPermissionItem {
  id: string;
  key: string;
  name: string;
  description: string;
  category: "NONE" | "READ" | "WRITE" | "DELETE";
  assigned: boolean;
}

export interface StaffPermissionModule {
  id: string;
  key: string;
  name: string;
  description: string;
  permissions: StaffPermissionItem[];
}

export interface StaffRoleDetail extends StaffRoleSummary {
  modules: StaffPermissionModule[];
}

export interface StaffRolesPage {
  items: StaffRoleSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  totals: {
    active: number;
    inactive: number;
    custom: number;
    assignedUsers: number;
  };
}

export interface CreateStaffRolePayload {
  name: string;
  description?: string | null;
  permissionIds: string[];
}

export interface UpdateStaffRolePayload {
  name?: string;
  description?: string | null;
}

export interface ReplaceStaffRolePermissionsResult {
  role: StaffRoleDetail;
  affectedAccounts: number;
  revokedSessions: number;
}

export interface MasterTransferCandidate {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: { id: string; name: string };
}

export interface MasterTransferCandidates {
  accounts: MasterTransferCandidate[];
  fallbackRoles: Array<{ id: string; name: string }>;
}

export interface RequestMasterTransferPayload {
  targetAccountId: string;
  previousMasterRoleId: string;
  password: string;
}

export interface RequestMasterTransferResult {
  challengeToken: string;
  expiresInSeconds: number;
}

export interface ConfirmMasterTransferPayload {
  challengeToken: string;
  verificationCode: string;
}

export interface StaffRoleActions {
  canView: boolean;
  canEdit: boolean;
  canManagePermissions: boolean;
  canToggle: boolean;
  canTransferMaster: boolean;
}

export function buildStaffRoleQuery(
  filters: StaffRoleFilters,
): URLSearchParams {
  const query = new URLSearchParams();
  query.set("page", String(filters.page));
  query.set("limit", String(filters.limit));
  const search = filters.search?.trim();
  if (search) query.set("search", search);
  if (filters.status) query.set("status", filters.status);
  return query;
}

export function getStaffRoleActions({
  role,
  permissions,
  isMasterActor,
}: {
  role: StaffRoleSummary;
  permissions: readonly (string | { key: string })[];
  isMasterActor: boolean;
}): StaffRoleActions {
  const keys = new Set(
    permissions.map((permission) =>
      typeof permission === "string" ? permission : permission.key,
    ),
  );
  const custom = !role.isProtected;
  return {
    canView: keys.has("view_roles"),
    canEdit: custom && keys.has("update_roles"),
    canManagePermissions:
      custom && keys.has("manage_role_permissions"),
    canToggle: custom && keys.has("toggle_roles"),
    canTransferMaster:
      role.name === "Administrador" &&
      role.isProtected &&
      isMasterActor &&
      keys.has("transfer_master_role"),
  };
}

export function buildMasterTransferConfirmation(
  values: ConfirmMasterTransferPayload & Record<string, unknown>,
): ConfirmMasterTransferPayload {
  return {
    challengeToken: values.challengeToken,
    verificationCode: values.verificationCode,
  };
}

export function isCustomActiveRole(
  role: Pick<StaffRoleSummary, "isActive" | "isProtected">,
) {
  return role.isActive && !role.isProtected;
}
