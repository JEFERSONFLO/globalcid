import test from "node:test";
import assert from "node:assert/strict";
import {
  countPermissionChanges,
  getTransferStepVisibility,
  toggleModulePermissions,
  togglePermission,
  validateStaffRoleForm,
} from "./staff-role-form.contract.ts";

test("valida nombre obligatorio y longitud mínima", () => {
  assert.deepEqual(
    validateStaffRoleForm({ name: " ", description: "" }),
    { name: "El nombre del rol es obligatorio." },
  );
  assert.deepEqual(
    validateStaffRoleForm({ name: "A", description: "" }),
    { name: "El nombre debe tener al menos 2 caracteres." },
  );
  assert.deepEqual(
    validateStaffRoleForm({ name: "Operaciones", description: "" }),
    {},
  );
});

test("el paso OTP no expone datos de credenciales ni cuentas", () => {
  assert.deepEqual(getTransferStepVisibility("otp"), {
    showTarget: false,
    showFallbackRole: false,
    showPassword: false,
    showEmail: false,
    showOtp: true,
  });
});

test("alterna permisos sin mutar la selección original", () => {
  const original = ["permission-a"];
  const added = togglePermission(original, "permission-b");
  const removed = togglePermission(added, "permission-a");

  assert.deepEqual(original, ["permission-a"]);
  assert.deepEqual(added, ["permission-a", "permission-b"]);
  assert.deepEqual(removed, ["permission-b"]);
});

test("selecciona o limpia un módulo completo sin duplicados", () => {
  assert.deepEqual(
    toggleModulePermissions(["outside"], ["a", "b"], true),
    ["outside", "a", "b"],
  );
  assert.deepEqual(
    toggleModulePermissions(["outside", "a", "b"], ["a", "b"], false),
    ["outside"],
  );
});

test("cuenta adiciones y retiros de permisos", () => {
  assert.deepEqual(
    countPermissionChanges(["a", "b"], ["b", "c", "d"]),
    { added: 2, removed: 1, total: 3 },
  );
});
