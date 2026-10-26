# Task 3 — Creación, actualización y cambio de rol

## Estado

Completada. Se añadieron los contratos y operaciones de escritura del módulo
aislado de administradores Staff:

- `POST /admin/staff-administrators`
- `PATCH /admin/staff-administrators/:id`
- `PATCH /admin/staff-administrators/:id/role`

Los handlers declaran, respectivamente, `add_admin`, `update_admin` y
`change_admin_role`. El módulo sigue sin conectarse a `AdminModule`, conforme a
la restricción de esta tarea.

## Archivos

Modificados:

- `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`

Creado:

- `src/admin-staff-administrators-write.spec.ts`
- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-3-report.md`

No se modificó el schema, no se instalaron dependencias y no se modificó el
wiring de `AdminModule`.

## Evidencia TDD

### RED

Comando:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts
```

Resultado observado antes de producción:

```text
FAIL src/admin-staff-administrators-write.spec.ts
TS2724/TS2305: no existen ChangeStaffAdministratorRoleDto,
CreateStaffAdministratorDto ni UpdateStaffAdministratorDto
TS2339: no existen create, update ni changeRole en el repositorio
Test Suites: 1 failed, 1 total
Tests:       0 total
Exit code: 1
```

El fallo fue la ausencia exacta de los contratos y comportamientos nuevos.

### GREEN

Verificación focal fresca:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts

Test Suites: 1 passed, 1 total
Tests:       14 passed, 14 total
Snapshots:   0 total
Time:        9.657 s
Exit code: 0
```

La suite comprueba:

- validación de UUID, teléfono de nueve dígitos y política de contraseña;
- normalización de email antes de `@IsEmail` en el contrato HTTP;
- creación transaccional con bcrypt de 10 rondas y respuesta pública;
- normalización `trim().toLowerCase()` del email;
- conflicto estable para email duplicado;
- confirmación de contraseña;
- rol inexistente, inactivo y técnico;
- actualización limitada a nombre, apellido y teléfono;
- bloqueo de actualización para `Deleted`;
- cambio de rol solo para `Active`;
- bloqueo del auto-cambio;
- revocación de todas las `AdminSession` activas;
- metadata de permisos de los tres endpoints.

## Regresiones y build

Task 2:

```text
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
Time:        13.003 s
Exit code: 0
```

Guards:

```text
npm test -- --runInBand src/admin-auth-guards.spec.ts

Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Time:        9.002 s
Exit code: 0
```

Build:

```text
npm run build

> nest build
Exit code: 0
```

## Códigos de error

- `400 PASSWORD_CONFIRMATION_MISMATCH`
- `400 TECHNICAL_ROLE_NOT_ASSIGNABLE`
- `400 INVALID_STATUS_TRANSITION`
- `403 SELF_ADMIN_ACTION_FORBIDDEN`
- `404 STAFF_ADMIN_NOT_FOUND`
- `404 STAFF_ROLE_NOT_FOUND`
- `409 STAFF_EMAIL_ALREADY_EXISTS`

Un rol inactivo se trata como no asignable/no disponible y devuelve
`STAFF_ROLE_NOT_FOUND`; el rol técnico exacto `Suspendido` conserva su código
específico.

## Autorrevisión

- La creación normaliza el email, comprueba duplicado y crea `StaffAccount` con
  su `StaffUser` dentro de una transacción.
- El DTO también normaliza el email antes de validarlo; este caso tuvo un ciclo
  adicional RED (`email` era el único error, 1 fallida/13 aprobadas) y GREEN
  (14/14).
- `hashPassword(dto.password, 10)` se usa y el `select` público excluye
  contraseña, hashes, OTP, tokens y campos de bloqueo.
- `requireAssignableRole` rechaza roles ausentes/inactivos y `Suspendido`.
- `requireTarget` exige una cuenta Staff con `StaffUser`.
- La actualización rechaza `Deleted` y solo escribe `firstName`, `lastName` y
  `phone`.
- El cambio de rol bloquea al actor sobre sí mismo, exige estado `Active`,
  actualiza `staffRoleId` y revoca `AdminSession.isActive` en la misma
  transacción.
- La ruta específica `:id/role` está declarada antes de `:id`.
- La auditoría textual focalizada devolvió
  `NO_FORBIDDEN_OR_SENSITIVE_LOG_MATCHES` y `NOT_WIRED_IN_ADMIN_MODULE`.
- No se tocó el comportamiento ni la suite de Task 2.

## Preocupaciones

- Las pruebas usan un cliente Prisma simulado; no se ejecutó integración contra
  una base PostgreSQL real.
- Por restricción de esta tarea, las rutas aún no están activas en la aplicación
  hasta que una tarea posterior conecte el módulo.
- Git no está disponible en el workspace y no se creó commit.

## Fix round 1

### Hallazgo 1 — Conflicto de unicidad concurrente

Se añadió una prueba que mantiene la preconsulta sin duplicado y hace que
`tx.staffAccount.create` rechace con una instancia real de
`PrismaClientKnownRequestError` código `P2002`.

RED:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts

Expected constructor: ConflictException
Received constructor: PrismaClientKnownRequestError
Test Suites: 1 failed, 1 total
Tests:       1 failed, 14 passed, 15 total
Exit code: 1
```

El límite `staffAccount.create` ahora captura únicamente errores Prisma
conocidos `P2002` y los traduce a:

```text
409 STAFF_EMAIL_ALREADY_EXISTS
```

La preconsulta se conserva para el caso normal; la captura cubre la carrera
entre la consulta y el insert. Otros errores se relanzan sin traducción.

### Hallazgo 2 — `null` en campos opcionales

Se añadió una prueba con:

- `CreateStaffAdministratorDto.phone = null`;
- `UpdateStaffAdministratorDto.firstName = null`;
- `UpdateStaffAdministratorDto.lastName = null`;
- `UpdateStaffAdministratorDto.phone = null`.

RED:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts

Expected: ["phone"]
Received: []
Test Suites: 1 failed, 1 total
Tests:       1 failed, 15 passed, 16 total
Exit code: 1
```

En esos cuatro campos, `@IsOptional()` fue sustituido por:

```ts
@ValidateIf((_object, value) => value !== undefined)
```

Así, `undefined` conserva la semántica de omisión y `null` ejecuta
`IsString`/`Matches`, por lo que se rechaza. Los nombres requeridos del DTO de
creación ya rechazaban `null`.

### Fortalecimiento de la creación

La prueba de creación ahora también:

- compara el `select` completo con la selección pública cerrada;
- verifica que no contiene password, OTP, bloqueo ni tokens;
- obtiene el costo del hash generado mediante `getRounds()` y exige `10`.

### GREEN y verificaciones finales

Escrituras:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts

Test Suites: 1 passed, 1 total
Tests:       16 passed, 16 total
Snapshots:   0 total
Time:        10.442 s
Exit code: 0
```

Regresión Task 2:

```text
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
Snapshots:   0 total
Time:        14.262 s
Exit code: 0
```

Guards:

```text
npm test -- --runInBand src/admin-auth-guards.spec.ts

Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Snapshots:   0 total
Time:        9.443 s
Exit code: 0
```

Build:

```text
npm run build

> nest build
Exit code: 0
```

Auditoría:

```text
NO_FORBIDDEN_OR_SENSITIVE_LOG_MATCHES
NOT_WIRED_IN_ADMIN_MODULE
```

No se modificaron schema, dependencias, tablas fuera del alcance ni wiring.
