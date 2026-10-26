import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  clearPrivateSessionCache,
  privateSessionQueryKeys,
} from "../../../services/queryClient";
import type { StaffAuditFilters, StaffSessionFilters } from "../contracts/staff-security.contract";
import {
  listStaffSessions,
  listStaffAuditLogs,
  revokeAllStaffSessions,
  revokeStaffSession,
  type RevokeStaffSessionsResult,
} from "../services/staff-security.service";

export const staffSecurityKeys = {
  sessions: (filters: StaffSessionFilters) => ["staff-security", "sessions", filters] as const,
  audit: (filters: StaffAuditFilters) => ["staff-security", "audit", filters] as const,
};

export function useStaffSessions(filters: StaffSessionFilters) {
  return useQuery({
    queryKey: staffSecurityKeys.sessions(filters),
    queryFn: () => listStaffSessions(filters),
  });
}

export function useStaffAuditLogs(filters: StaffAuditFilters) {
  return useQuery({
    queryKey: staffSecurityKeys.audit(filters),
    queryFn: () => listStaffAuditLogs(filters),
  });
}

function useStaffSessionsInvalidation() {
  const client = useQueryClient();
  return async (result: RevokeStaffSessionsResult) => {
    await client.invalidateQueries({ queryKey: ["staff-security", "sessions"] });
    if (!result.revokedCurrentSession) return;
    clearPrivateSessionCache(client);
    client.removeQueries({ queryKey: privateSessionQueryKeys.authSession });
    window.location.assign("/login");
  };
}

export function useRevokeStaffSession() {
  const invalidate = useStaffSessionsInvalidation();
  return useMutation({
    mutationFn: revokeStaffSession,
    onSuccess: invalidate,
  });
}

export function useRevokeAllStaffSessions() {
  const invalidate = useStaffSessionsInvalidation();
  return useMutation({
    mutationFn: revokeAllStaffSessions,
    onSuccess: invalidate,
  });
}
