export interface StaffSessionFilters {
  page: number;
  limit: number;
  accountId?: string;
  search?: string;
  from?: string;
  to?: string;
}

export interface StaffSessionApiRow {
  id: string;
  account_id: string;
  created_at: string;
  expires_at: string;
  is_active: boolean;
  account: {
    email: string;
    staffUser: { firstName: string; lastName: string } | null;
  };
  loginLog: {
    ip_address: string | null;
    device_os: string | null;
    browser_name: string | null;
    browser_version: string | null;
  } | null;
}

export interface SafeStaffSessionRow {
  id: string;
  accountId: string;
  staffName: string;
  email: string;
  device: string;
  ipAddress: string;
  createdAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface StaffAuditFilters {
  page: number;
  limit: number;
  actorId?: string;
  targetId?: string;
  action?: string;
  from?: string;
  to?: string;
}

export interface StaffAuditApiRow {
  id: string;
  action: string;
  created_at: string;
  actor: { email: string } | null;
  target: { email: string } | null;
}

export interface SafeStaffAuditRow {
  id: string;
  action: string;
  actionLabel: string;
  actorEmail: string;
  targetEmail: string;
  createdAt: string;
}

function optionalValue(value?: string) {
  const normalized = value?.trim();
  return normalized || undefined;
}

export function buildStaffSessionsQuery(filters: StaffSessionFilters) {
  return {
    page: filters.page,
    limit: filters.limit,
    ...(optionalValue(filters.accountId) ? { accountId: optionalValue(filters.accountId) } : {}),
    ...(optionalValue(filters.search) ? { search: optionalValue(filters.search) } : {}),
    ...(optionalValue(filters.from) ? { from: optionalValue(filters.from) } : {}),
    ...(optionalValue(filters.to) ? { to: optionalValue(filters.to) } : {}),
  };
}

export function buildRevokeSessionUrl(sessionId: string) {
  return `/admin/staff-security/sessions/${encodeURIComponent(sessionId)}`;
}

export function buildRevokeAllSessionsUrl(accountId: string) {
  return `/admin/staff-security/accounts/${encodeURIComponent(accountId)}/revoke-sessions`;
}

export function buildStaffAuditQuery(filters: StaffAuditFilters) {
  return {
    page: filters.page,
    limit: filters.limit,
    ...(optionalValue(filters.actorId) ? { actorId: optionalValue(filters.actorId) } : {}),
    ...(optionalValue(filters.targetId) ? { targetId: optionalValue(filters.targetId) } : {}),
    ...(optionalValue(filters.action) ? { action: optionalValue(filters.action) } : {}),
    ...(optionalValue(filters.from) ? { from: optionalValue(filters.from) } : {}),
    ...(optionalValue(filters.to) ? { to: optionalValue(filters.to) } : {}),
  };
}

const auditActionLabels: Record<string, string> = {
  SESSION_REVOKED: "Sesión revocada",
  ALL_SESSIONS_REVOKED: "Sesiones revocadas",
  STAFF_CREATED: "Administrador creado",
  STAFF_UPDATED: "Administrador actualizado",
  STAFF_SUSPENDED: "Administrador suspendido",
  STAFF_REACTIVATED: "Administrador reactivado",
  STAFF_DELETED: "Administrador eliminado",
  STAFF_ROLE_CHANGED: "Rol de administrador cambiado",
  STAFF_ROLE_PERMISSIONS_REPLACED: "Permisos de rol reemplazados",
  MASTER_TRANSFER_REQUESTED: "Transferencia maestra solicitada",
  MASTER_TRANSFER_CONFIRMED: "Transferencia maestra confirmada",
  PASSWORD_RECOVERY_REQUESTED: "Recuperación de contraseña solicitada",
  PASSWORD_RECOVERY_VALIDATED: "Código de recuperación validado",
  PASSWORD_RESET_COMPLETED: "Contraseña restablecida",
};

export function toSafeAuditRow(row: StaffAuditApiRow): SafeStaffAuditRow {
  return {
    id: row.id,
    action: row.action,
    actionLabel: auditActionLabels[row.action] ?? "Acción administrativa",
    actorEmail: row.actor?.email ?? "Sistema",
    targetEmail: row.target?.email ?? "—",
    createdAt: row.created_at,
  };
}

export function toSafeSessionRow(session: StaffSessionApiRow): SafeStaffSessionRow {
  const staffName = [session.account.staffUser?.firstName, session.account.staffUser?.lastName]
    .filter(Boolean)
    .join(" ") || "—";
  const deviceParts = [
    session.loginLog?.device_os,
    [session.loginLog?.browser_name, session.loginLog?.browser_version]
      .filter(Boolean)
      .join(" "),
  ].filter(Boolean);

  return {
    id: session.id,
    accountId: session.account_id,
    staffName,
    email: session.account.email,
    device: deviceParts.join(" · ") || "—",
    ipAddress: session.loginLog?.ip_address || "—",
    createdAt: session.created_at,
    expiresAt: session.expires_at,
    isActive: session.is_active,
  };
}
