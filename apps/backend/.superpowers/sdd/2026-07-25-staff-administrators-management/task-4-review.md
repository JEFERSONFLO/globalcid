# Task 4 review — Suspensión, eliminación lógica y reactivación

## Veredictos

- **Conformidad con la spec:** ❌
- **Calidad:** **Findings**
- **Evidencia:** revisión estática del paquete y de todos los archivos indicados; no se
  relanzaron pruebas, build ni formato, conforme a la instrucción de revisión.

## Findings

### [Medium] La transición se valida sobre una lectura separada y después se sobrescribe el estado sin condición

**Referencias:**

- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:310`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:311`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:321`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:214`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:220`

`restrictAccount()` y `reactivate()` leen el estado, lo validan en memoria y luego
ejecutan un `update` por `id` que no incluye el estado esperado. La transacción aporta
rollback, pero no evita que dos transacciones lean simultáneamente el mismo estado y
que una escriba después de que la otra ya haya cambiado la fila.

Ejemplo: suspensión y eliminación concurrentes pueden leer ambas `Active`; si la
eliminación confirma primero, la suspensión todavía puede sobrescribir `Deleted` con
`Suspended`. Esto materializa una transición `Deleted → Suspended`, no permitida por el
contrato, y permite que una acción con `suspend_admin` revierta parcialmente una
eliminación lógica sin `reactivate_admin`. Dos reactivaciones concurrentes también
pueden aprobar desde el mismo estado anterior y la última sobrescribir el rol de la
primera.

La transición debe ser un compare-and-set atómico, por ejemplo con `updateMany` cuyo
`where` contenga `id` y el/los estados de origen admitidos, comprobando `count === 1`;
otra opción es bloquear la fila o usar aislamiento serializable con manejo de
conflictos. Si la condición ya no coincide, debe devolverse
`INVALID_STATUS_TRANSITION` y revertirse el resto de la transacción.

### [Low] El doble transaccional no comprueba los filtros ni los targets reales de las mutaciones

**Referencias:**

- `src/admin-staff-administrators-lifecycle.spec.ts:138`
- `src/admin-staff-administrators-lifecycle.spec.ts:147`
- `src/admin-staff-administrators-lifecycle.spec.ts:156`
- `src/admin-staff-administrators-lifecycle.spec.ts:182`

Los mocks de `staffAccount.update`, `staffUser.update` y
`adminSession.updateMany` ignoran `where` —y, para sesiones, también `data`— y mutan
siempre el target predefinido. Por eso la prueba podría seguir verde si producción
actualizara otro `StaffUser`, revocara sesiones de otro administrador o usara un
payload incorrecto. La única llamada cuyos argumentos se verifican en el happy path
es la búsqueda del rol `Suspendido`.

Conviene afirmar explícitamente:

- `staffAccount.update`/operación condicional con el target y estado correctos;
- `staffUser.update` con `where: { id: target.staffUser.id }`;
- `adminSession.updateMany` con
  `where: { adminId: target.id, isActive: true }` y
  `data: { isActive: false }`;
- los argumentos equivalentes para eliminación y reactivación.

La prueba transaccional simulada tampoco cubre la carrera descrita en el finding
anterior.

## Matriz de conformidad

- ✅ `ReactivateStaffAdministratorDto` exige `staffRoleId` con `@IsUUID()`.
- ✅ Caminos secuenciales implementados: `Active → Suspended`,
  `Active|Suspended → Deleted` y `Suspended|Deleted → Active`.
- ✅ Suspensión y eliminación bloquean la autoacción con
  `SELF_ADMIN_ACTION_FORBIDDEN` dentro de la transacción.
- ✅ Restricción resuelve el nombre exacto `Suspendido`, actualiza estado y rol, y
  revoca todas las sesiones activas del target.
- ✅ No existe eliminación física de `StaffAccount` ni `StaffUser`.
- ✅ Reactivación exige un rol explícito, activo y no técnico, no restaura el rol
  anterior y no toca sesiones.
- ✅ Los códigos de error estables requeridos están presentes.
- ✅ Los endpoints y permisos son correctos, y las rutas específicas preceden a
  `PATCH :id` y `GET :id`.
- ✅ El alcance respeta la prohibición de schema, wiring y dependencias según los
  archivos revisados y la evidencia entregada.
- ❌ La corrección de las transiciones no queda preservada ante solicitudes
  concurrentes porque la escritura no está condicionada al estado validado.

## Evaluación de la evidencia

El reporte contiene evidencia RED, GREEN, regresión, build y formato suficientemente
detallada para la entrega. Se acepta como evidencia declarada, sin reruns. La
preocupación anotada en el propio reporte sobre el cliente Prisma simulado es
relevante: ese doble verifica rollback observable, pero no aislamiento ni conflictos
concurrentes de PostgreSQL.
