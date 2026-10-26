import assert from "node:assert/strict";
import test from "node:test";

import {
  buildRevokeAllSessionsUrl,
  buildRevokeSessionUrl,
  buildStaffAuditQuery,
  buildStaffSessionsQuery,
  toSafeAuditRow,
  toSafeSessionRow,
} from "./staff-security.contract.ts";

test("serializa filtros de sesiones Staff sin incluir valores vacíos", () => {
  assert.deepEqual(
    buildStaffSessionsQuery({ page: 2, limit: 20, accountId: "", search: "  Ana  ", from: "", to: undefined }),
    { page: 2, limit: 20, search: "Ana" },
  );
});

test("construye URLs de revocación Staff sin tokens", () => {
  assert.equal(buildRevokeSessionUrl("session-1"), "/admin/staff-security/sessions/session-1");
  assert.equal(buildRevokeAllSessionsUrl("account-1"), "/admin/staff-security/accounts/account-1/revoke-sessions");
});

test("mapea solo campos seguros para la tabla de sesiones", () => {
  const row = toSafeSessionRow({
    id: "session-1",
    account_id: "account-1",
    created_at: "2026-09-06T10:00:00.000Z",
    expires_at: "2026-09-07T10:00:00.000Z",
    is_active: true,
    session_token: "secret",
    account: { email: "staff@example.com", staffUser: { firstName: "Ana", lastName: "Torres" } },
    loginLog: { ip_address: "127.0.0.1", device_os: "Windows", browser_name: "Chrome", browser_version: "140" },
  });

  assert.deepEqual(row, {
    id: "session-1",
    accountId: "account-1",
    staffName: "Ana Torres",
    email: "staff@example.com",
    device: "Windows · Chrome 140",
    ipAddress: "127.0.0.1",
    createdAt: "2026-09-06T10:00:00.000Z",
    expiresAt: "2026-09-07T10:00:00.000Z",
    isActive: true,
  });
  assert.equal("session_token" in row, false);
});

test("serializa solo filtros permitidos para la auditoría Staff", () => {
  assert.deepEqual(
    buildStaffAuditQuery({
      page: 1,
      limit: 20,
      actorId: " actor-1 ",
      targetId: "",
      action: "STAFF_CREATED",
      from: "2026-09-01",
      to: "",
      metadata: "no-debe-viajar",
    }),
    {
      page: 1,
      limit: 20,
      actorId: "actor-1",
      action: "STAFF_CREATED",
      from: "2026-09-01",
    },
  );
});

test("mapea auditoría a una fila segura y etiqueta acciones desconocidas", () => {
  const known = toSafeAuditRow({
    id: "audit-1",
    action: "STAFF_CREATED",
    created_at: "2026-09-06T12:00:00.000Z",
    metadata: { password: "never", code: "never", session_token: "never" },
    actor: { email: "actor@example.com" },
    target: { email: "target@example.com" },
  });
  const unknown = toSafeAuditRow({
    id: "audit-2",
    action: "FUTURE_ACTION",
    created_at: "2026-09-06T12:00:00.000Z",
    actor: null,
    target: null,
  });

  assert.deepEqual(known, {
    id: "audit-1",
    action: "STAFF_CREATED",
    actionLabel: "Administrador creado",
    actorEmail: "actor@example.com",
    targetEmail: "target@example.com",
    createdAt: "2026-09-06T12:00:00.000Z",
  });
  assert.equal(unknown.actionLabel, "Acción administrativa");
  assert.equal("metadata" in known, false);
  assert.equal("password" in known, false);
  assert.equal("code" in known, false);
  assert.equal("session_token" in known, false);
});
