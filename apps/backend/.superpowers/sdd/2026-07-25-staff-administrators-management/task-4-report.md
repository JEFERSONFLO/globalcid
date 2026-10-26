# Task 4 — Suspensión, eliminación lógica y reactivación

## Estado

`DONE_WITH_CONCERNS`

Se implementó el ciclo de vida aislado de administradores Staff:

- `Active → Suspended`;
- `Active | Suspended → Deleted`;
- `Suspended | Deleted → Active`.

Los endpoints añadidos son:

- `POST /admin/staff-administrators/:id/suspend`;
- `DELETE /admin/staff-administrators/:id`;
- `POST /admin/staff-administrators/:id/reactivate`.

Declaran, respectivamente, las permissions `suspend_admin`, `delete_admin` y
`reactivate_admin`. Las rutas específicas permanecen antes de los handlers
genéricos `PATCH :id` y `GET :id`.

## Archivos

Modificados:

- `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`;
- `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`;
- `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`;
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`;
- `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`.

Creados:

- `src/admin-staff-administrators-lifecycle.spec.ts`;
- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-4-report.md`.

No se modificó `prisma/schema.prisma`, no se instalaron dependencias, no se
tocaron tablas fuera de Staff y no se modificó el wiring.

## Implementación

### Restricción de cuenta

`suspend()` y `delete()` delegan al helper interno genérico
`restrictAccount(actorId, targetId, nextStatus)`.

Una sola llamada a `prisma.$transaction` contiene:

1. bloqueo de autoacción mediante `SELF_ADMIN_ACTION_FORBIDDEN`;
2. resolución del target Staff y validación de transición;
3. resolución por nombre exacto del rol técnico `Suspendido`;
4. actualización lógica de `StaffAccount.status`;
5. asignación de `StaffUser.staffRoleId` al rol técnico;
6. revocación de todas las `AdminSession` activas del target.

No se llama a `delete` sobre `StaffAccount` ni `StaffUser`.

### Reactivación

Se añadió `ReactivateStaffAdministratorDto` con `@IsUUID()` sobre
`staffRoleId`.

`reactivate()`:

- acepta únicamente targets `Suspended` o `Deleted`;
- exige un rol explícito existente, activo y distinto de `Suspendido`;
- actualiza estado y rol en una sola transacción;
- asigna exactamente el rol solicitado, sin recuperar el rol anterior;
- no crea, activa ni modifica sesiones.

### Errores estables

La implementación conserva:

- `SELF_ADMIN_ACTION_FORBIDDEN`;
- `INVALID_STATUS_TRANSITION`;
- `STAFF_ADMIN_NOT_FOUND`;
- `STAFF_ROLE_NOT_FOUND`;
- `TECHNICAL_ROLE_NOT_ASSIGNABLE`.

## Evidencia TDD

### RED

Se creó primero `src/admin-staff-administrators-lifecycle.spec.ts`.

Comando:

```text
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts
```

La primera compilación falló por ausencia exacta del nuevo contrato:

```text
TS2724: no existe ReactivateStaffAdministratorDto
TS2339: no existen suspend, delete ni reactivate
Test Suites: 1 failed, 1 total
Exit code: 1
```

Se ajustó únicamente el tipado temporal de la prueba para que Jest pudiera
ejecutar los casos sin añadir producción. RED conductual observado:

```text
Test Suites: 1 failed, 1 total
Tests:       9 failed, 9 total
TypeError: repository.suspend is not a function
TypeError: repository.delete is not a function
TypeError: repository.reactivate is not a function
TypeError: ReactivateStaffAdministratorDto is not a constructor
Exit code: 1
```

Los nueve casos provenían de los siete escenarios obligatorios, con eliminación
parametrizada en dos estados, más la inspección de metadata.

### GREEN

Después de la implementación mínima y de convertir la eliminación parametrizada
en un único caso contractual con ambas entradas:

```text
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts

Test Suites: 1 passed, 1 total
Tests:       8 passed, 8 total
Snapshots:   0 total
Time:        13.266 s
Exit code: 0
```

La suite cubre:

- suspensión, rol técnico y revocación completa de sesiones;
- eliminación lógica desde `Active` y `Suspended`, sin borrado de filas;
- bloqueo de suspensión y eliminación propias;
- validación UUID y obligatoriedad del rol explícito de reactivación;
- rechazo de rol ausente, inactivo o técnico;
- ausencia de restauración del rol anterior;
- todas las transiciones incompatibles;
- `STAFF_ADMIN_NOT_FOUND`;
- rollback observable de estado, rol y sesiones ante fallo intermedio;
- metadata de las tres permissions.

## Regresiones, build y formato

Regresión Tasks 2–3:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts src/admin-staff-administrators-query.spec.ts

Test Suites: 2 passed, 2 total
Tests:       23 passed, 23 total
Snapshots:   0 total
Time:        14.41 s
Exit code: 0
```

Build:

```text
npm run build

> nest build
Exit code: 0
```

Formato:

```text
Checking formatting...
All matched files use Prettier code style!
Exit code: 0
```

## Autorrevisión

- Las mutaciones lifecycle usan exclusivamente `staffAccount`, `staffUser`,
  `staffRole` y `adminSession`.
- La auditoría textual focalizada devolvió
  `NO_FORBIDDEN_OR_SENSITIVE_LOG_MATCHES`.
- La auditoría de wiring devolvió `NOT_WIRED_IN_ADMIN_MODULE`.
- No existe borrado físico de filas Staff.
- La autoacción se rechaza dentro de la misma transacción de restricción.
- El rol técnico se busca por nombre exacto `Suspendido`.
- La reactivación nunca consulta ni restaura el rol anterior.
- La reactivación no toca `AdminSession`.
- No se modificó schema, dependencias ni wiring.
- No se creó commit.

## Preocupaciones

- Las pruebas usan un cliente Prisma simulado con estado transaccional; verifican
  el límite y el rollback observable, pero no ejecutan una transacción contra
  PostgreSQL real.
- El módulo continúa sin conexión a `AdminModule` por restricción explícita; los
  endpoints no estarán activos hasta la tarea de wiring correspondiente.
- El workspace no expone metadata Git válida, por lo que no fue posible obtener
  `git diff`/`git status`; el alcance se auditó sobre la lista explícita de
  archivos tocados.

## Fix round 1

### Hallazgo medium — transición TOCTOU

La validación inicial de estado y la escritura estaban separadas. Aunque ambas
ocurrían dentro de una transacción, `staffAccount.update({ where: { id } })`
podía sobrescribir una transición concurrente confirmada después de la lectura.

Se añadieron primero pruebas para exigir compare-and-set atómico en las tres
transiciones y para simular que otra transacción ganó la carrera mediante
`updateMany -> { count: 0 }`.

RED:

```text
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts

Test Suites: 1 failed, 1 total
Tests:       6 failed, 5 passed, 11 total
Exit code: 1
```

Los seis fallos comprobaron que:

- suspensión, eliminación y reactivación aún no llamaban `updateMany` con el
  estado origen;
- las tres operaciones aceptaban `count: 0` y continuaban con rol/sesiones.

La implementación ahora condiciona la escritura de `StaffAccount`:

```text
suspend:    id + status Active
delete:     id + status in [Active, Suspended]
reactivate: id + status in [Suspended, Deleted]
```

Cada transición verifica `count === 1` antes de modificar `StaffUser` o
`AdminSession`. Un resultado distinto lanza
`400 INVALID_STATUS_TRANSITION`; la excepción aborta la transacción.

### Hallazgo low — dobles sin targets efectivos

El doble de Prisma ahora:

- aplica el filtro de `staffAccount.updateMany` al id y estado actuales;
- rechaza un `staffUser.update` dirigido a otro id;
- revoca únicamente sesiones que coinciden con `adminId` e `isActive`;
- aplica el valor recibido en `data`.

Los happy paths comprueban los argumentos completos:

- `StaffAccount`: target, estados origen y estado destino;
- `StaffUser`: id exacto y `staffRoleId`;
- `AdminSession`: target activo y `isActive: false`.

Las pruebas de carrera también verifican que `count: 0` no alcanza las
mutaciones de rol ni sesiones y que el estado transaccional se revierte.

### GREEN y verificación fresca

Lifecycle:

```text
npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts

Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        12.935 s
Exit code: 0
```

Regresión Tasks 2–3:

```text
npm test -- --runInBand src/admin-staff-administrators-write.spec.ts src/admin-staff-administrators-query.spec.ts

Test Suites: 2 passed, 2 total
Tests:       23 passed, 23 total
Snapshots:   0 total
Time:        13.781 s
Exit code: 0
```

Build:

```text
npm run build

> nest build
Exit code: 0
```

El fix se limitó a la prueba lifecycle, el repositorio Prisma de
`staff-administrators` y esta sección del reporte. No se modificaron schema,
dependencias ni wiring.
