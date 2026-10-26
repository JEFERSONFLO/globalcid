# Staff Administrators Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar de extremo a extremo un módulo aislado para listar, crear, actualizar, suspender, eliminar lógicamente, reactivar y administrar roles/permisos de cuentas administrativas Staff.

**Architecture:** NestJS expondrá un módulo exclusivo bajo `/admin/staff-administrators`, con DTOs, caso de uso y repositorio Prisma propios. React consumirá un contrato tipado único y TanStack Query mantendrá sincronizados listado, roles y permisos; ninguna operación de este módulo usará tablas de usuarios normales ni el controller administrativo general.

**Tech Stack:** NestJS 11, Prisma 7, PostgreSQL, Jest 30, React 19, TypeScript 5.9, Axios, TanStack Query, Material UI y Vite 8.

## Global Constraints

- No modificar `prisma/schema.prisma`.
- No instalar dependencias.
- No usar `Account`, `User`, `Permission` ni `AdminAccess`.
- Usar `StaffAccount`, `StaffUser`, `StaffRole`, `StaffPermission`,
  `StafRolePermission` y `AdminSession`.
- No introducir bypass por nombre de rol.
- No registrar contraseñas, tokens, OTP ni payloads sensibles.
- Suspensión y eliminación son lógicas y revocan todas las sesiones.
- Reactivación exige escoger un nuevo rol activo.
- Preservar cambios no relacionados en ambos worktrees.
- Todo cambio de comportamiento sigue RED → GREEN → REFACTOR.
- El workspace actual no contiene un repositorio `.git` válido. Los checkpoints
  se documentan en el plan; los commits solo podrán realizarse cuando se
  restaure la metadata Git.

---

### Task 1: Catálogo de permisos y rol técnico Suspendido

**Files:**
- Modify: `prisma/admin-staff-rbac.catalog.ts`
- Modify: `prisma/seed-admin-staff-rbac-permissions.ts`
- Modify: `src/admin-staff-rbac-catalog.spec.ts`

**Interfaces:**
- Consumes: `ADMIN_STAFF_MODULES`, `ADMIN_STAFF_PERMISSIONS`.
- Produces: permisos `change_admin_role`, `suspend_admin`, `delete_admin` y
  `reactivate_admin`; rol exacto `Suspendido` sin permisos.

- [ ] **Step 1: Escribir pruebas RED del catálogo y rol técnico**

Extender la prueba para exigir:

```ts
expect(permissionKeys).toEqual(
  expect.arrayContaining([
    'change_admin_role',
    'suspend_admin',
    'delete_admin',
    'reactivate_admin',
  ]),
);
```

Añadir una prueba con Prisma falso que ejecute
`seedAdminStaffRbacPermissions(fakePrisma)` y verifique que el rol
`Suspendido` termina sin relaciones, aunque inicialmente tenga permisos.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
npm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts
```

Expected: FAIL porque faltan las cuatro claves y el seed no normaliza
`Suspendido`.

- [ ] **Step 3: Implementar catálogo y normalización idempotente**

Añadir las cuatro entradas al módulo `admins`. Dentro de la transacción del
seed:

```ts
const suspendedRole = await tx.staffRole.upsert({
  where: { name: 'Suspendido' },
  update: {
    description: 'Rol técnico sin accesos para cuentas suspendidas o eliminadas.',
    isActive: true,
  },
  create: {
    name: 'Suspendido',
    description: 'Rol técnico sin accesos para cuentas suspendidas o eliminadas.',
    isActive: true,
  },
});

await tx.stafRolePermission.deleteMany({
  where: { staffRoleId: suspendedRole.id },
});
```

Asignar todo el catálogo únicamente al rol `Administrador`.

- [ ] **Step 4: Ejecutar GREEN y comprobar idempotencia**

Run:

```powershell
npm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts
npm run seed:admin-staff-rbac
npm run seed:admin-staff-rbac
```

Expected: PASS; ambas ejecuciones terminan sin duplicados y `Suspendido`
mantiene cero permisos.

- [ ] **Step 5: Registrar checkpoint**

Registrar en este plan el resultado de pruebas y ambas salidas del seed. El
commit queda pendiente hasta restaurar `.git`.

---

### Task 2: Contratos, listado, detalle y opciones de rol

**Files:**
- Create: `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- Create: `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- Create: `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- Create: `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- Create: `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- Create: `src/presentation/rest/admin/staff-administrators/admin-staff-management.module.ts`
- Create: `src/admin-staff-administrators-query.spec.ts`

**Interfaces:**
- Produces:

```ts
interface StaffAdministratorListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: Status;
  roleId?: string;
}

interface StaffAdministratorSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: Status;
  role: { id: string; name: string };
  lastLogin: string | null;
  createdAt: string;
}
```

- `GET /admin/staff-administrators`
- `GET /admin/staff-administrators/roles`
- `GET /admin/staff-administrators/:id`

- [ ] **Step 1: Escribir pruebas RED de consultas**

Cubrir:

```ts
it('pagina y filtra StaffAccount sin secretos');
it('busca por nombre, apellido o email normalizado');
it('excluye Suspendido de roles seleccionables');
it('responde STAFF_ADMIN_NOT_FOUND para un id inexistente');
it('no selecciona password, OTP, lockUntil ni token');
```

La prueba del controller debe inspeccionar
`ADMIN_PERMISSION_KEY === 'view_admin'` en los tres handlers.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts
```

Expected: FAIL porque el módulo todavía no existe.

- [ ] **Step 3: Implementar DTOs y repositorio mínimo**

Usar `class-transformer` para números y `class-validator`:

```ts
export class ListStaffAdministratorsQueryDto {
  @Type(() => Number) @IsInt() @Min(1) page = 1;
  @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(Status) status?: Status;
  @IsOptional() @IsUUID() roleId?: string;
}
```

La consulta Prisma selecciona solo campos públicos de `staffAccount`,
`staffUser` y `staffRole`. Aplicar `skip`, `take`, `orderBy` y devolver:

```ts
{ data, meta: { total, page, limit, lastPage } }
```

- [ ] **Step 4: Implementar caso de uso, controller y módulo**

Aplicar:

```ts
@AdminAuthorized('view_admin')
@Get()
list(@Query() query: ListStaffAdministratorsQueryDto) {}

@AdminAuthorized('view_admin')
@Get('roles')
listRoles() {}

@AdminAuthorized('view_admin')
@Get(':id')
findOne(@Param('id', ParseUUIDPipe) id: string) {}
```

Declarar `roles` antes de `:id`.

- [ ] **Step 5: Ejecutar GREEN y build**

Run:

```powershell
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts
npm run build
```

Expected: PASS y exit code 0.

---

### Task 3: Creación, actualización y cambio de rol

**Files:**
- Modify: `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- Modify: `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- Modify: `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- Create: `src/admin-staff-administrators-write.spec.ts`

**Interfaces:**
- Produces:

```ts
interface CreateStaffAdministratorDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  staffRoleId: string;
}

interface UpdateStaffAdministratorDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

interface ChangeStaffAdministratorRoleDto {
  staffRoleId: string;
}
```

- [ ] **Step 1: Escribir pruebas RED de escritura**

Cubrir creación válida, email minúsculo, duplicado `409`, contraseñas
distintas `400`, rol inexistente/inactivo/técnico, actualización de una cuenta
no eliminada, cambio de rol solo activo, auto-cambio bloqueado y revocación de
sesiones al cambiar rol.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts
```

Expected: FAIL por métodos ausentes.

- [ ] **Step 3: Implementar validadores compartidos del repositorio**

Crear métodos privados:

```ts
private async requireAssignableRole(tx: Prisma.TransactionClient, roleId: string)
private async requireTarget(tx: Prisma.TransactionClient, accountId: string)
private assertNotSelf(actorId: string, targetId: string)
```

`requireAssignableRole` exige `isActive: true` y `name: { not: 'Suspendido' }`.

- [ ] **Step 4: Implementar creación y actualización**

Normalizar email mediante `trim().toLowerCase()`, validar confirmación y usar
`hashPassword(dto.password, 10)`. Crear `StaffAccount` y `StaffUser` en una
transacción. Nunca devolver el hash.

- [ ] **Step 5: Implementar cambio de rol**

En una transacción:

```ts
await tx.staffUser.update({
  where: { id: target.staffUser.id },
  data: { staffRoleId: role.id },
});
await tx.adminSession.updateMany({
  where: { adminId: target.id, isActive: true },
  data: { isActive: false },
});
```

- [ ] **Step 6: Añadir endpoints y permisos**

```ts
@AdminAuthorized('add_admin') @Post()
@AdminAuthorized('update_admin') @Patch(':id')
@AdminAuthorized('change_admin_role') @Patch(':id/role')
```

- [ ] **Step 7: Ejecutar GREEN, regresión y build**

Run:

```powershell
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts
npm test -- --runInBand src/admin-auth-guards.spec.ts
npm run build
```

Expected: PASS.

---

### Task 4: Suspensión, eliminación lógica y reactivación

**Files:**
- Modify: `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- Modify: `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- Modify: `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- Create: `src/admin-staff-administrators-lifecycle.spec.ts`

**Interfaces:**
- Produces `ReactivateStaffAdministratorDto { staffRoleId: string }`.
- Produce transiciones `Active → Suspended`, `Active|Suspended → Deleted` y
  `Suspended|Deleted → Active`.

- [ ] **Step 1: Escribir pruebas RED de ciclo de vida**

Cubrir:

```ts
it('suspende, asigna Suspendido y revoca todas las sesiones en una transacción');
it('elimina lógicamente sin borrar StaffAccount ni StaffUser');
it('bloquea suspender y eliminar la cuenta propia');
it('reactiva solo con un rol activo explícito');
it('no restaura el rol anterior');
it('rechaza transiciones incompatibles con INVALID_STATUS_TRANSITION');
it('un fallo intermedio revierte estado, rol y sesiones');
```

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts
```

Expected: FAIL por operaciones ausentes.

- [ ] **Step 3: Implementar transición a estado restringido**

Reutilizar una función interna:

```ts
restrictAccount(actorId, targetId, nextStatus: 'Suspended' | 'Deleted')
```

Dentro de `prisma.$transaction`, resolver el rol `Suspendido`, actualizar
`StaffAccount.status`, `StaffUser.staffRoleId` y todas las
`AdminSession.isActive`.

- [ ] **Step 4: Implementar reactivación**

Validar estado actual, resolver un rol asignable y actualizar estado/rol en una
transacción. No crear ni reactivar sesiones.

- [ ] **Step 5: Añadir endpoints**

```ts
@AdminAuthorized('suspend_admin') @Post(':id/suspend')
@AdminAuthorized('delete_admin') @Delete(':id')
@AdminAuthorized('reactivate_admin') @Post(':id/reactivate')
```

- [ ] **Step 6: Ejecutar GREEN y suite focalizada**

Run:

```powershell
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts src/admin-staff-administrators-write.spec.ts
npm run build
```

Expected: PASS.

---

### Task 5: Permisos administrados exclusivamente por rol

**Files:**
- Create: `src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto.ts`
- Modify: `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- Modify: `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- Create: `src/admin-staff-role-permissions.spec.ts`

**Interfaces:**
- Produces:

```ts
class ReplaceStaffRolePermissionsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}
```

- `GET /admin/staff-administrators/roles/:roleId/permissions`
- `PUT /admin/staff-administrators/roles/:roleId/permissions`

- [ ] **Step 1: Escribir pruebas RED**

Cubrir agrupación por `StaffModule`, IDs inválidos, rol inexistente, bloqueo
absoluto de `Suspendido`, reemplazo atómico, `skipDuplicates`, y cantidad de
cuentas activas afectadas.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
npm test -- --runInBand src/admin-staff-role-permissions.spec.ts
```

Expected: FAIL por contratos ausentes.

- [ ] **Step 3: Implementar consulta**

Devolver:

```ts
{
  role: { id, name },
  affectedActiveAccounts: number,
  modules: [{
    id, key, name,
    permissions: [{ id, key, name, description, assigned }],
  }],
}
```

- [ ] **Step 4: Implementar reemplazo transaccional**

Validar todos los `permissionIds`. En una transacción:

```ts
await tx.stafRolePermission.deleteMany({ where: { staffRoleId: roleId } });
await tx.stafRolePermission.createMany({
  data: permissionIds.map((staffPermissionId) => ({
    staffRoleId: roleId,
    staffPermissionId,
  })),
  skipDuplicates: true,
});
```

Revocar las sesiones activas de todas las cuentas que comparten el rol para
que el cambio se aplique de inmediato.

- [ ] **Step 5: Añadir endpoints y ejecutar GREEN**

Aplicar `view_permissions` y `manage_admin_permissions`.

Run:

```powershell
npm test -- --runInBand src/admin-staff-role-permissions.spec.ts
npm run build
```

Expected: PASS.

---

### Task 6: Integración del módulo y retiro de lógica mezclada

**Files:**
- Modify: `src/presentation/rest/admin/admin.module.ts`
- Modify: `src/presentation/rest/admin/admin/admin.controller.ts`
- Modify: `src/aplication/use-cases/admin/admin/admin.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/admin/admin.repository.ts`
- Modify: `src/admin-endpoint-permissions.spec.ts`
- Create: `src/admin-staff-module-boundaries.spec.ts`

**Interfaces:**
- Consumes: `AdminStaffManagementModule`.
- Retira del controller general los handlers de listado, creación y permisos
  de administradores.

- [ ] **Step 1: Escribir prueba RED de límites**

La prueba lee los archivos de producción y exige:

```ts
expect(generalAdminController).not.toMatch(/create\/admin|admins\/permissions/);
expect(generalAdminRepository).not.toMatch(/stafRolePermission|staffRole\.find/);
expect(staffRepository).not.toMatch(/prisma\.(account|user|permission|adminAccess)\./);
```

También exige que `AdminModule` importe el módulo nuevo.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
npm test -- --runInBand src/admin-staff-module-boundaries.spec.ts
```

Expected: FAIL porque la lógica antigua todavía está en el controller y
repositorio general.

- [ ] **Step 3: Conectar módulo y retirar contratos antiguos**

Importar/exportar `AdminStaffManagementModule`. Eliminar únicamente métodos de
administradores Staff y permisos migrados; conservar perfil propio, empresas,
pagos y demás lógica hasta sus módulos futuros.

- [ ] **Step 4: Actualizar matriz de endpoints**

Mover las expectativas de permisos a los handlers del controller nuevo y
añadir las siete claves funcionales.

- [ ] **Step 5: Ejecutar GREEN y backend completo**

Run:

```powershell
npm test -- --runInBand
npm run build
```

Expected: todas las suites pasan.

---

### Task 7: Contrato frontend, servicios y hooks Staff

**Files (frontend):**
- Create: `src/features/users/staff-administrators/contracts/staff-administrators.contract.ts`
- Create: `src/features/users/staff-administrators/contracts/staff-administrators.contract.test.mjs`
- Create: `src/features/users/staff-administrators/services/staff-administrators.service.ts`
- Create: `src/features/users/staff-administrators/hooks/useStaffAdministrators.ts`
- Modify: `package.json`

**Interfaces:**
- Produces tipos idénticos a los DTOs de Task 2–5.
- Produce claves TanStack:
  `['staff-administrators', filters]`,
  `['staff-administrator-roles']`,
  `['staff-role-permissions', roleId]`.

- [ ] **Step 1: Escribir pruebas RED de contrato**

Probar funciones puras:

```ts
buildStaffAdministratorQuery(filters)
buildCreateStaffAdministratorPayload(values)
getStaffAdministratorActions(currentId, target, permissions)
canReactivateWithRole(roleId)
```

Exigir que el payload no contenga `dni`, `address`, `first_name` ni
`last_name`.

- [ ] **Step 2: Registrar prueba y ejecutar RED**

Añadir el archivo al script `npm test`.

Run:

```powershell
npm test
```

Expected: FAIL porque el contrato no existe.

- [ ] **Step 3: Implementar contrato puro**

`getStaffAdministratorActions` debe ocultar autoacciones y respetar tanto
estado como permisos.

- [ ] **Step 4: Implementar servicios**

Usar exclusivamente `/admin/staff-administrators`; no capturar errores para
convertirlos en `null`. Implementar `list`, `detail`, `roles`, `create`,
`update`, `changeRole`, `suspend`, `remove`, `reactivate`,
`getRolePermissions` y `replaceRolePermissions`.

- [ ] **Step 5: Implementar hooks e invalidación**

Después de crear, actualizar o cambiar estado/rol, invalidar
`staff-administrators`, el detalle del ID afectado y
`staff-administrator-roles`. Después de reemplazar permisos, invalidar además
`staff-role-permissions` para el rol, `staff-administrators` y `access`. No
aplicar actualizaciones optimistas a estados o roles.

- [ ] **Step 6: Ejecutar GREEN y TypeScript focalizado**

Run:

```powershell
npm test
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/features/users/staff-administrators/contracts/staff-administrators.contract.ts src/features/users/staff-administrators/services/staff-administrators.service.ts src/features/users/staff-administrators/hooks/useStaffAdministrators.ts
```

Expected: PASS.

---

### Task 8: Listado y ciclo de vida en el frontend

**Files (frontend):**
- Create: `src/features/users/staff-administrators/components/StaffAdministratorStatusDialog.tsx`
- Create: `src/features/users/staff-administrators/components/ReactivateStaffAdministratorDialog.tsx`
- Create: `src/features/users/staff-administrators/components/ChangeStaffRoleDialog.tsx`
- Modify: `src/features/users/admin/pages/AdminPage.tsx`
- Modify: `src/features/users/admin/types/admin.type.ts`
- Modify: `src/routers/routes.tsx`

**Interfaces:**
- Consumes hooks y contratos de Task 7.
- Produce listado con paginación/filtros del servidor y acciones reales.

- [ ] **Step 1: Extender prueba RED de decisiones UI**

Añadir casos para:

- cuenta propia;
- `Active`, `Suspended` y `Deleted`;
- permisos presentes/ausentes;
- reactivación sin rol;
- rol técnico excluido.

- [ ] **Step 2: Ejecutar RED**

Run: `npm test`

Expected: FAIL en decisiones aún no representadas.

- [ ] **Step 3: Reemplazar estado local simulado**

Eliminar eliminación, edición y cambios masivos locales. Conectar filtros,
página y límite a `useStaffAdministrators`. Renderizar estados Prisma con
etiquetas en español.

- [ ] **Step 4: Implementar diálogos**

Suspender y eliminar muestran confirmación. Reactivar no habilita confirmar
sin `staffRoleId`. Cambiar rol solo acepta roles del endpoint de opciones.

- [ ] **Step 5: Mostrar acciones según autorización**

Consumir permisos de `useAccess()` y
`getStaffAdministratorActions(...)`. No usar el nombre del rol para habilitar
acciones.

- [ ] **Step 6: Ejecutar GREEN y build Vite**

Run:

```powershell
npm test
.\node_modules\.bin\vite.cmd build
```

Expected: PASS; advertencias de tamaño existentes se documentan por separado.

---

### Task 9: Formulario Staff y permisos por rol

**Files (frontend):**
- Create: `src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx`
- Create: `src/features/users/staff-administrators/components/StaffRolePermissionsDialog.tsx`
- Modify: `src/features/users/add-admin/AddAdmin.tsx`
- Delete: `src/features/users/add-admin/components/PermissionAssigner.tsx`
- Delete: `src/features/users/add-admin/form/initialValues.ts`
- Delete: `src/features/users/add-admin/form/sections.tsx`
- Delete: `src/features/users/add-admin/form/validationSchema.ts`
- Delete: `src/features/users/add-admin/services/admin.service.ts`
- Delete: `src/features/users/add-admin/hook/useAdmin.ts`
- Delete: `src/features/users/add-admin/types/admins.types.ts`

**Interfaces:**
- Consumes contratos/hook Task 7.
- Produce formulario exacto y editor de permisos orientado a rol.

- [ ] **Step 1: Escribir RED para payload y política del formulario**

Exigir campos Staff exactos, rol obligatorio, confirmación y limpieza de
campos sensibles después de éxito.

- [ ] **Step 2: Ejecutar RED**

Run: `npm test`

Expected: FAIL porque el formulario anterior usa nombres de usuario normal.

- [ ] **Step 3: Implementar formulario**

Usar Formik/Yup ya instalados. Cargar roles, mostrar permisos del rol elegido y
enviar el payload exacto. En éxito ejecutar:

```ts
resetForm();
queryClient.invalidateQueries({ queryKey: ['staff-administrators'] });
```

- [ ] **Step 4: Implementar editor de permisos por rol**

Agrupar por módulo, mostrar `affectedActiveAccounts`, advertir impacto y
guardar reemplazo completo. Bloquear cualquier intento sobre `Suspendido`.

- [ ] **Step 5: Retirar frontend antiguo**

Eliminar imports, servicios y modal que aparentan asignación directa a una
cuenta. Confirmar:

```powershell
rg -n "admin/user/create/admin|admin/user/assign/permissions|PermissionAssigner" src/features/users
```

Expected: cero coincidencias.

- [ ] **Step 6: Ejecutar GREEN y build**

Run:

```powershell
npm test
.\node_modules\.bin\vite.cmd build
```

Expected: PASS.

---

### Task 10: Verificación integral y auditoría de alcance

**Files:**
- Modify: `docs/superpowers/plans/2026-07-25-staff-administrators-management.md` para registrar evidencia.

**Interfaces:**
- No produce código nuevo; certifica todos los requisitos del diseño.

- [ ] **Step 1: Verificar backend completo**

Run:

```powershell
npm test -- --runInBand
npm run build
.\node_modules\.bin\prisma.cmd validate
.\node_modules\.bin\prisma.cmd migrate status
```

Expected: cero fallos, schema válido y base actualizada.

- [ ] **Step 2: Verificar frontend**

Run:

```powershell
npm test
.\node_modules\.bin\vite.cmd build
```

Ejecutar además el TypeScript focalizado de Tasks 7–9. Registrar por separado
los errores globales preexistentes de módulos no relacionados.

- [ ] **Step 3: Auditar límites y secretos**

Backend:

```powershell
rg -n "prisma\\.(account|user|permission|adminAccess)\\." src/infrastructure/persistence/prisma/admin/staff-administrators
rg -n "create/admin|assign/permissions|admins/permissions" src/presentation/rest/admin/admin
```

Frontend:

```powershell
rg -n "admin/user/create/admin|admin/user/assign/permissions|auth/logout/admin" src
rg -n "console\\.(log|error).*?(password|token|otp|permission)" src/features/users
```

Expected: cero coincidencias.

- [ ] **Step 4: Auditar base Staff**

Ejecutar una consulta Prisma de solo lectura y comprobar:

- existe exactamente un rol `Suspendido`;
- `Suspendido` tiene cero permisos;
- `Administrador` tiene las claves nuevas;
- ninguna cuenta `Suspended` o `Deleted` conserva sesiones activas;
- ninguna cuenta `Suspended` o `Deleted` conserva un rol distinto de
  `Suspendido`.

- [ ] **Step 5: Revisar requisito por requisito**

Comparar la evidencia con
`docs/superpowers/specs/2026-07-25-staff-administrators-management-design.md`.
No declarar el módulo completo si falta evidencia para cualquier endpoint,
transición, permiso, pantalla o auditoría.
