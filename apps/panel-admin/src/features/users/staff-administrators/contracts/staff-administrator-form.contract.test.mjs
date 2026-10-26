import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCreateStaffAdministratorFormPayload,
  buildStaffRolePermissionReplacement,
  createStaffAdministratorValidationSchema,
  getCreateStaffAdministratorInitialValues,
  getSafeStaffAdministratorFormErrors,
  getStaffRolePermissionImpactText,
  getStaffRolePermissionSelection,
  hasRequiredStaffRole,
  isValidOptionalStaffPhone,
  isValidStaffPassword,
} from "./staff-administrator-form.contract.ts";

test("construye el payload de creación exacto y omite el teléfono vacío", () => {
  const payload = buildCreateStaffAdministratorFormPayload({
    firstName: "Ana",
    lastName: "Paredes",
    email: "ana@example.com",
    phone: " ",
    password: "Password1!",
    confirmPassword: "Password1!",
    staffRoleId: "2dd7cbd0-f411-499b-8288-7c2f2b424d5c",
  });

  assert.deepEqual(payload, {
    firstName: "Ana",
    lastName: "Paredes",
    email: "ana@example.com",
    password: "Password1!",
    confirmPassword: "Password1!",
    staffRoleId: "2dd7cbd0-f411-499b-8288-7c2f2b424d5c",
  });
});

test("replica la política backend de contraseña", () => {
  for (const valid of ["Password1!", "Abcdef1_"]) {
    assert.equal(isValidStaffPassword(valid), true, valid);
  }

  for (const invalid of [
    "Pass1!",
    "PASSWORD1!",
    "password1!",
    "Password!",
    "Password1",
  ]) {
    assert.equal(isValidStaffPassword(invalid), false, invalid);
  }
});

test("acepta teléfono opcional o exactamente nueve dígitos", () => {
  for (const valid of [undefined, "", "   ", "987654321"]) {
    assert.equal(isValidOptionalStaffPhone(valid), true, String(valid));
  }

  for (const invalid of ["98765432", "9876543210", "+51987654321", "987A54321"]) {
    assert.equal(isValidOptionalStaffPhone(invalid), false, invalid);
  }
});

test("el schema Formik trata espacios de teléfono como valor opcional", async () => {
  await assert.doesNotReject(
    createStaffAdministratorValidationSchema.validate({
      firstName: "Ana",
      lastName: "Paredes",
      email: "ana@example.com",
      phone: "   ",
      password: "Password1!",
      confirmPassword: "Password1!",
      staffRoleId: "2dd7cbd0-f411-499b-8288-7c2f2b424d5c",
    }),
  );
});

test("exige seleccionar un rol Staff no vacío", () => {
  assert.equal(hasRequiredStaffRole("role-id"), true);
  assert.equal(hasRequiredStaffRole(" role-id "), true);
  assert.equal(hasRequiredStaffRole(""), false);
  assert.equal(hasRequiredStaffRole("   "), false);
  assert.equal(hasRequiredStaffRole(undefined), false);
});

test("restablece todos los campos, incluidos email y contraseñas, tras crear", () => {
  assert.deepEqual(getCreateStaffAdministratorInitialValues(), {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    staffRoleId: "",
  });
});

test("deriva la selección asignada y comunica el impacto compartido del rol", () => {
  const response = {
    role: {
      id: "2dd7cbd0-f411-499b-8288-7c2f2b424d5c",
      name: "Operaciones",
    },
    affectedActiveAccounts: 3,
    modules: [
      {
        id: "module-users",
        key: "users",
        name: "Usuarios",
        permissions: [
          {
            id: "0c8ffad9-f7e0-4056-880d-dfd41f5e8a18",
            key: "view_admin",
            name: "Ver administradores",
            description: "Permite consultar administradores.",
            assigned: true,
          },
          {
            id: "6e42f5f7-1e15-4507-b775-f5adf02cc6b0",
            key: "add_admin",
            name: "Crear administradores",
            description: "Permite crear administradores.",
            assigned: false,
          },
        ],
      },
    ],
  };

  assert.deepEqual(getStaffRolePermissionSelection(response.modules), [
    "0c8ffad9-f7e0-4056-880d-dfd41f5e8a18",
  ]);
  assert.equal(
    getStaffRolePermissionImpactText(response),
    'Los permisos se aplican a todos los administradores que comparten el rol "Operaciones". Afectará a 3 cuentas activas.',
  );
});

test("reemplaza la lista completa, incluso vacía, sin payload por cuenta", () => {
  assert.deepEqual(
    buildStaffRolePermissionReplacement([
      "0c8ffad9-f7e0-4056-880d-dfd41f5e8a18",
      "0c8ffad9-f7e0-4056-880d-dfd41f5e8a18",
      "6e42f5f7-1e15-4507-b775-f5adf02cc6b0",
    ]),
    {
      permissionIds: [
        "0c8ffad9-f7e0-4056-880d-dfd41f5e8a18",
        "6e42f5f7-1e15-4507-b775-f5adf02cc6b0",
      ],
    },
  );

  const emptyReplacement = buildStaffRolePermissionReplacement([]);
  assert.deepEqual(emptyReplacement, { permissionIds: [] });
  assert.equal("accountId" in emptyReplacement, false);
});

test("mapea errores backend por campo sin revelar el detalle recibido", () => {
  const errors = getSafeStaffAdministratorFormErrors({
    response: {
      data: {
        message: [
          "phone must match /^\\d{9}$/ regular expression",
          "password must be longer than or equal to 8 characters",
        ],
      },
    },
  });

  assert.deepEqual(errors, {
    fieldErrors: {
      phone: "El teléfono debe tener exactamente 9 dígitos.",
      password:
        "Usa al menos 8 caracteres con mayúscula, minúscula, número y símbolo.",
    },
    globalError: null,
  });

  assert.deepEqual(
    getSafeStaffAdministratorFormErrors({
      response: {
        data: {
          message: "duplicate ana@example.com in StaffAccount",
        },
      },
    }),
    {
      fieldErrors: {},
      globalError:
        "No se pudo guardar el administrador. Revisa los datos e inténtalo nuevamente.",
    },
  );
});
