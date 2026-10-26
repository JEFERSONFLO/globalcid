import { api } from "../../../services/axiosInstance";
import {
  buildRevokeAllSessionsUrl,
  buildRevokeSessionUrl,
  buildStaffSessionsQuery,
  type StaffSessionApiRow,
  type StaffSessionFilters,
} from "../contracts/staff-security.contract";

export interface StaffSessionsPage {
  data: StaffSessionApiRow[];
  meta: { total: number; page: number; limit: number };
}

export interface RevokeStaffSessionsResult {
  revokedCount: number;
  revokedCurrentSession: boolean;
}

export async function listStaffSessions(filters: StaffSessionFilters) {
  const response = await api.get<StaffSessionsPage>("/admin/staff-security/sessions", {
    params: buildStaffSessionsQuery(filters),
  });
  return response.data;
}

export async function revokeStaffSession(sessionId: string) {
  const response = await api.delete<RevokeStaffSessionsResult>(
    buildRevokeSessionUrl(sessionId),
  );
  return response.data;
}

export async function revokeAllStaffSessions(accountId: string) {
  const response = await api.post<RevokeStaffSessionsResult>(
    buildRevokeAllSessionsUrl(accountId),
  );
  return response.data;
}
