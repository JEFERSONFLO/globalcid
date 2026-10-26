import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCreateStaffAdministratorPayload,
  buildStaffAdministratorQuery,
  canReactivateWithRole,
  getStaffAdministratorActions,
  getStaffAdministratorActionsForProfile,
  isAssignableStaffRole,
} from "./staff-administrators.contract.ts";

const activeTarget = {
  id: "target-account",
  firstName: "Ana",
  lastName: "Paredes",
  email: "ana@example.com",
  phone: "987654321",
  avatar: null,
  status: "Active",
  role: { id: "role-1", name: "Operaciones" },
  lastLogin: null,
  createdAt: "2026-07-25T10:00:00.000Z",
};

const allActionPermissions = [
  "update_admin",
  "change_admin_role",
  "suspend_admin",
  "delete_admin",
  "reactivate_admin",
];

test("serializa solo filtros definidos y normaliza la busqueda", () => {
  const query = buildStaffAdministratorQuery({
    page: 2,
    limit: 50,
    search: "  ana@example.com  ",
    status: "Suspended",
    roleId: "role-1",
  });

  assert.equal(
    query.toString(),
    "page=2&limit=50&search=ana%40example.com&status=Suspended&roleId=role-1",
  );
  assert.equal(
    buildStaffAdministratorQuery({
      search: "   ",
      status: undefined,
      roleId: "",
    }).toString(),
    "",
  );
});

test("crea el payload Staff exacto sin campos heredados", () => {
  const payload = buildCreateStaffAdministratorPayload({
    firstName: "Ana",
    lastName: "Paredes",
    email: "ANA@EXAMPLE.COM",
    phone: "987654321",
    password: "Password1!",
    confirmPassword: "Password1!",
    staffRoleId: "role-1",
    dni: "12345678",
    address: "Av. Siempre Viva",
    first_name: "nombre-incorrecto",
    last_name: "apellido-incorrecto",
  });

  assert.deepEqual(payload, {
    firstName: "Ana",
    lastName: "Paredes",
    email: "ANA@EXAMPLE.COM",
    phone: "987654321",
    password: "Password1!",
    confirmPassword: "Password1!",
    staffRoleId: "role-1",
  });
  for (const forbiddenField of [
    "dni",
    "address",
    "first_name",
    "last_name",
  ]) {
    assert.equal(forbiddenField in payload, false);
  }
});

test("omite el telefono opcional cuando esta vacio", () => {
  assert.deepEqual(
    buildCreateStaffAdministratorPayload({
      firstName: "Ana",
      lastName: "Paredes",
      email: "ana@example.com",
      phone: "  ",
      password: "Password1!",
      confirmPassword: "Password1!",
      staffRoleId: "role-1",
    }),
    {
      firstName: "Ana",
      lastName: "Paredes",
      email: "ana@example.com",
      password: "Password1!",
      confirmPassword: "Password1!",
      staffRoleId: "role-1",
    },
  );
});

test("habilita las acciones activas cuando estan todos sus permisos", () => {
  assert.deepEqual(
    getStaffAdministratorActions(
      "current-account",
      activeTarget,
      allActionPermissions,
    ),
    {
      canEdit: true,
      canChangeRole: true,
      canSuspend: true,
      canDelete: true,
      canReactivate: false,
    },
  );

  assert.deepEqual(
    getStaffAdministratorActions("current-account", activeTarget, [
      "update-admin",
      "change_role",
      "suspend",
      "delete",
      "reactivate",
    ]),
    {
      canEdit: false,
      canChangeRole: false,
      canSuspend: false,
      canDelete: false,
      canReactivate: false,
    },
  );
});

test("vincula cada accion a su clave de permiso exacta", () => {
  const cases = [
    {
      permission: "update_admin",
      target: activeTarget,
      expected: {
        canEdit: true,
        canChangeRole: false,
        canSuspend: false,
        canDelete: false,
        canReactivate: false,
      },
    },
    {
      permission: "change_admin_role",
      target: activeTarget,
      expected: {
        canEdit: false,
        canChangeRole: true,
        canSuspend: false,
        canDelete: false,
        canReactivate: false,
      },
    },
    {
      permission: "suspend_admin",
      target: activeTarget,
      expected: {
        canEdit: false,
        canChangeRole: false,
        canSuspend: true,
        canDelete: false,
        canReactivate: false,
      },
    },
    {
      permission: "delete_admin",
      target: activeTarget,
      expected: {
        canEdit: false,
        canChangeRole: false,
        canSuspend: false,
        canDelete: true,
        canReactivate: false,
      },
    },
    {
      permission: "reactivate_admin",
      target: { ...activeTarget, status: "Suspended" },
      expected: {
        canEdit: false,
        canChangeRole: false,
        canSuspend: false,
        canDelete: false,
        canReactivate: true,
      },
    },
  ];

  for (const { permission, target, expected } of cases) {
    assert.deepEqual(
      getStaffAdministratorActions("current-account", target, [permission]),
      expected,
      permission,
    );
  }
});

test("impide cambiar rol, suspender o eliminar la cuenta actual", () => {
  assert.deepEqual(
    getStaffAdministratorActions(
      activeTarget.id,
      activeTarget,
      allActionPermissions,
    ),
    {
      canEdit: true,
      canChangeRole: false,
      canSuspend: false,
      canDelete: false,
      canReactivate: false,
    },
  );
});

test("no ofrece acciones si no puede identificar la cuenta actual", () => {
  assert.deepEqual(
    getStaffAdministratorActions(null, activeTarget, allActionPermissions),
    {
      canEdit: false,
      canChangeRole: false,
      canSuspend: false,
      canDelete: false,
      canReactivate: false,
    },
  );
});

test("resuelve acciones con el ID del perfil y no con accountId de access", () => {
  const accessResponse = {
    accountId: activeTarget.id,
    permissions: allActionPermissions,
  };

  assert.deepEqual(
    getStaffAdministratorActionsForProfile(
      {
        profile: { id: "current-profile-account" },
        loading: false,
        failed: false,
      },
      activeTarget,
      accessResponse.permissions,
    ),
    {
      canEdit: true,
      canChangeRole: true,
      canSuspend: true,
      canDelete: true,
      canReactivate: false,
    },
  );

  assert.deepEqual(
    getStaffAdministratorActionsForProfile(
      {
        profile: { id: activeTarget.id },
        loading: false,
        failed: false,
      },
      activeTarget,
      accessResponse.permissions,
    ),
    {
      canEdit: true,
      canChangeRole: false,
      canSuspend: false,
      canDelete: false,
      canReactivate: false,
    },
  );

  assert.deepEqual(
    getStaffAdministratorActionsForProfile(
      {
        profile: { id: "retained-profile-account" },
        loading: false,
        failed: true,
      },
      activeTarget,
      accessResponse.permissions,
    ),
    {
      canEdit: false,
      canChangeRole: false,
      canSuspend: false,
      canDelete: false,
      canReactivate: false,
    },
  );
});

test("solo permite reactivar cuentas suspendidas o eliminadas", () => {
  for (const status of ["Suspended", "Deleted"]) {
    assert.deepEqual(
      getStaffAdministratorActions(
        "current-account",
        { ...activeTarget, status },
        allActionPermissions,
      ),
      {
        canEdit: false,
        canChangeRole: false,
        canSuspend: false,
        canDelete: false,
        canReactivate: true,
      },
    );
  }

  assert.equal(
    getStaffAdministratorActions(
      "current-account",
      { ...activeTarget, status: "Suspended" },
      allActionPermissions.filter(
        (permission) => permission !== "reactivate_admin",
      ),
    ).canReactivate,
    false,
  );
});

test("no ofrece acciones para estados Staff no administrables", () => {
  for (const status of ["PENDING", "Inactive"]) {
    assert.deepEqual(
      getStaffAdministratorActions(
        "current-account",
        { ...activeTarget, status },
        allActionPermissions,
      ),
      {
        canEdit: false,
        canChangeRole: false,
        canSuspend: false,
        canDelete: false,
        canReactivate: false,
      },
    );
  }
});

test("exige un rol no vacio para confirmar la reactivacion", () => {
  assert.equal(canReactivateWithRole("role-1"), true);
  assert.equal(canReactivateWithRole("  role-1  "), true);
  assert.equal(canReactivateWithRole(""), false);
  assert.equal(canReactivateWithRole("   "), false);
  assert.equal(canReactivateWithRole(undefined), false);
  assert.equal(canReactivateWithRole(null), false);
});

test("excluye defensivamente el rol tecnico Suspendido de las selecciones", () => {
  assert.equal(
    isAssignableStaffRole({ id: "role-operations", name: "Operaciones" }),
    true,
  );
  assert.equal(
    isAssignableStaffRole({ id: "role-suspended", name: "Suspendido" }),
    false,
  );
});
