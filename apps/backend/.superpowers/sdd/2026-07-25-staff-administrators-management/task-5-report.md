# Task 5 — Permisos administrados exclusivamente por rol

## Estado

`DONE_WITH_CONCERNS`

Se implementaron:

- `GET /admin/staff-administrators/roles/:roleId/permissions`, protegido por
  `view_permissions`;
- `PUT /admin/staff-administrators/roles/:roleId/permissions`, protegido por
  `manage_admin_permissions`.

Ambos handlers están declarados antes de `GET :id`. El contrato devuelve rol,
número de cuentas Staff activas afectadas y permisos agrupados por
`StaffModule`, con `assigned` por permiso.

## Archivos

Creados:

- `src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto.ts`;
- `src/admin-staff-role-permissions.spec.ts`;
- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-5-report.md`.

Modificados:

- `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`;
- `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`;
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`;
- `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`.

No se modificaron schema, dependencias ni wiring. No se creó commit.

## Implementación

### Consulta

`getRolePermissions(roleId)`:

1. exige un `StaffRole` existente;
2. rechaza el nombre exacto `Suspendido` con
   `TECHNICAL_ROLE_NOT_EDITABLE`;
3. consulta el catálogo agrupado por `StaffModule`;
4. deriva `assigned` exclusivamente desde `StafRolePermission`;
5. cuenta `StaffAccount` en estado `Active` cuyo `StaffUser` comparte el rol.

### Reemplazo

`replaceRolePermissions(roleId, dto)` ejecuta en una sola
`prisma.$transaction`:

1. resolución y validación del rol;
2. validación de todos los UUID contra `StaffPermission`;
3. `deleteMany` de las relaciones actuales;
4. `createMany` con `{ staffRoleId, staffPermissionId }` y
   `skipDuplicates: true` cuando la lista no está vacía;
5. consulta de todos los IDs de `StaffAccount` activos cuyo `StaffUser`
   comparte el rol;
6. revocación de toda `AdminSession` activa mediante `adminId in [...]`;
7. refresco y devolución del mismo contrato agrupado del GET.

Una lista vacía ejecuta el borrado, omite `createMany` y conserva la revocación
de sesiones.

### DTO y errores

`ReplaceStaffRolePermissionsDto` usa exactamente:

- `@IsArray()`;
- `@ArrayUnique()`;
- `@IsUUID('4', { each: true })`.

La lista vacía es válida. Se usan los errores estables:

- `STAFF_ROLE_NOT_FOUND`;
- `TECHNICAL_ROLE_NOT_EDITABLE`;
- `STAFF_PERMISSION_NOT_FOUND`.

## Evidencia TDD

### RED

Se escribió primero `src/admin-staff-role-permissions.spec.ts` y se ejecutó:

```text
npm test -- --runInBand src/admin-staff-role-permissions.spec.ts
```

Tras corregir únicamente un import propio de metadata de la prueba, el RED
falló por la funcionalidad ausente:

```text
TS2307: no existe staff-role-permissions.dto
TS2339: no existen getRolePermissions ni replaceRolePermissions
Test Suites: 1 failed, 1 total
Exit code: 1
```

### GREEN

Después de la implementación mínima:

```text
npm test -- --runInBand src/admin-staff-role-permissions.spec.ts

Test Suites: 1 passed, 1 total
Tests:       10 passed, 10 total
Snapshots:   0 total
Exit code: 0
```

La suite cubre DTO, agrupación, `assigned`, conteo de cuentas, rol ausente,
inmutabilidad de `Suspendido`, validación previa de IDs, transacción y orden de
operaciones, `skipDuplicates`, lista vacía, revocación de sesiones, contrato de
respuesta, metadata y orden de rutas. También verifica que los delegates legacy
`Account`, `User`, `Permission` y `AdminAccess` permanezcan intactos.

## Regresión y build

Comando de regresión:

```text
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts src/admin-staff-administrators-write.spec.ts src/admin-staff-administrators-query.spec.ts

Test Suites: 3 passed, 3 total
Tests:       34 passed, 34 total
Snapshots:   0 total
Exit code: 0
```

Build:

```text
npm run build

> nest build
Exit code: 0
```

Los archivos tocados se formatearon con el binario local de Prettier, sin
instalar ni actualizar dependencias.

## Autorrevisión

- La lectura y mutación usan únicamente modelos Staff y `AdminSession`.
- No hay llamadas a delegates legacy `account`, `user`, `permission` ni
  `adminAccess`.
- No se añadieron logs ni se exponen secretos.
- El rol técnico exacto `Suspendido` se rechaza antes de cualquier lectura de
  permisos o mutación.
- Todos los IDs se validan antes del borrado.
- El reemplazo y la revocación ocurren antes del commit de la misma transacción.
- Las rutas específicas preceden al handler genérico `GET :id`.
- No se modificaron schema, dependencias ni wiring.

## Preocupaciones

- Las pruebas ejercitan el contrato Prisma mediante dobles; no ejecutan la
  transacción contra PostgreSQL real.
- Por la restricción explícita de no wiring, la disponibilidad efectiva de los
  endpoints sigue dependiendo de la tarea de integración correspondiente.
- El workspace no expone metadata Git válida, por lo que no fue posible obtener
  `git status`/`git diff`; el alcance se auditó con la lista explícita de
  archivos tocados.
