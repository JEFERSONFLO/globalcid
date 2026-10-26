import test from "node:test";
import assert from "node:assert/strict";
import {
  buildMasterTransferConfirmation,
  buildStaffRoleQuery,
  getStaffRoleActions,
  isCustomActiveRole,
} from "./staff-roles.contract.ts";

const customRole = {
  id: "65020bd4-1fc2-41aa-849f-f396eebdb712",
  name: "Operaciones",
  description: "Gestiona operaciones.",
  isActive: true,
  isProtected: false,
  permissionCount: 4,
  userCount: 2,
  createdAt: "2026-07-01T10:00:00.000Z",
  updatedAt: "2026-07-20T15:00:00.000Z",
};

test("serializa filtros definidos y normaliza la búsqueda", () => {
  const query = buildStaffRoleQuery({
    page: 2,
    limit: 10,
    search: "  soporte operativo  ",
    status: "active",
  });

  assert.equal(
    query.toString(),
    "page=2&limit=10&search=soporte+operativo&status=active",
  );
  assert.equal(
    buildStaffRoleQuery({
      page: 1,
      limit: 20,
      search: " ",
    }).toString(),
    "page=1&limit=20",
  );
});

test("un rol protegido nunca expone acciones ordinarias", () => {
  assert.deepEqual(
    getStaffRoleActions({
      role: { ...customRole, name: "Administrador", isProtected: true },
      permissions: [
        "view_roles",
        "update_roles",
        "manage_role_permissions",
        "toggle_roles",
        "transfer_master_role",
      ],
      isMasterActor: false,
    }),
    {
      canView: true,
      canEdit: false,
      canManagePermissions: false,
      canToggle: false,
      canTransferMaster: false,
    },
  );
});

test("la transferencia exige permiso y actor Administrador", () => {
  assert.equal(
    getStaffRoleActions({
      role: { ...customRole, name: "Administrador", isProtected: true },
      permissions: ["view_roles", "transfer_master_role"],
      isMasterActor: true,
    }).canTransferMaster,
    true,
  );
  assert.equal(
    getStaffRoleActions({
      role: customRole,
      permissions: ["view_roles", "transfer_master_role"],
      isMasterActor: true,
    }).canTransferMaster,
    false,
  );
});

test("construye confirmación OTP sin correo, contraseña ni datos de cuentas", () => {
  const payload = buildMasterTransferConfirmation({
    challengeToken: "signed-challenge",
    verificationCode: "123456",
    email: "master@example.com",
    password: "Password123!",
    targetAccountId: "target",
  });

  assert.deepEqual(payload, {
    challengeToken: "signed-challenge",
    verificationCode: "123456",
  });
});

test("solo considera asignable un rol personalizado activo", () => {
  assert.equal(isCustomActiveRole(customRole), true);
  assert.equal(isCustomActiveRole({ ...customRole, isActive: false }), false);
  assert.equal(
    isCustomActiveRole({ ...customRole, isProtected: true }),
    false,
  );
});
