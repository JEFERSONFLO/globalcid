import test from "node:test";
import assert from "node:assert/strict";
import {
  getSessionState,
  getPermissionAccessState,
  shouldLoadAccess,
} from "./session.contract.ts";
import { getLogoutOutcome } from "../logout/logout.contract.ts";

test("distingue sesión autenticada, inválida y backend no disponible", () => {
  assert.deepEqual(getSessionState({ data: { ok: true } }), {
    status: "authenticated",
  });
  assert.deepEqual(getSessionState({ error: { response: { status: 401 } } }), {
    status: "unauthenticated",
  });
  assert.deepEqual(getSessionState({ error: { response: { status: 403 } } }), {
    status: "unavailable",
  });
  assert.deepEqual(getSessionState({ error: new Error("network") }), {
    status: "unavailable",
  });
});

test("carga permisos solo después de autenticar la sesión", () => {
  assert.equal(shouldLoadAccess("authenticated"), true);
  assert.equal(shouldLoadAccess("unauthenticated"), false);
  assert.equal(shouldLoadAccess("unavailable"), false);
});

test("decide acceso sin confundir error con falta de permiso", () => {
  assert.equal(getPermissionAccessState(undefined, [], false, false), "allowed");
  assert.equal(
    getPermissionAccessState(["view_users"], ["view_users"], false, false),
    "allowed",
  );
  assert.equal(
    getPermissionAccessState(["view_users"], [], false, false),
    "denied",
  );
  assert.equal(
    getPermissionAccessState(["view_users"], [], true, false),
    "loading",
  );
  assert.equal(
    getPermissionAccessState(["view_users"], [], false, true),
    "unavailable",
  );
});

test("logout solo limpia el cliente si servidor confirma o la sesión ya no existe", () => {
  assert.equal(getLogoutOutcome(undefined), "completed");
  assert.equal(getLogoutOutcome({ response: { status: 401 } }), "completed");
  assert.equal(getLogoutOutcome({ response: { status: 500 } }), "retry");
  assert.equal(getLogoutOutcome(new Error("network")), "retry");
});
