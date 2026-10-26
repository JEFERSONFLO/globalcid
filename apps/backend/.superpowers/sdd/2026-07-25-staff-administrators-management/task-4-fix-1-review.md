# Task 4 fix round 1 — Re-review

## Veredicto

**TOCTOU original: ADDRESSED**

## Hallazgos nuevos Critical/Important

Ninguno.

## Evidencia estática

- Suspensión usa compare-and-set sobre `id + status: Active` antes de modificar
  rol o sesiones:
  `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:327`.
- Eliminación usa el mismo compare-and-set sobre
  `id + status in [Active, Suspended]`:
  `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:327`.
- Reactivación condiciona la escritura a
  `id + status in [Suspended, Deleted]`:
  `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:220`.
- Tanto `restrictAccount()` como `reactivate()` exigen `count === 1` y lanzan
  `INVALID_STATUS_TRANSITION` antes de modificar `StaffUser` o
  `AdminSession`:
  `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:227`
  y
  `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:337`.
- La suite comprueba los filtros y datos completos de `StaffAccount`,
  `StaffUser` y `AdminSession`, y cubre `count: 0` para suspensión,
  eliminación y reactivación:
  `src/admin-staff-administrators-lifecycle.spec.ts:221`,
  `src/admin-staff-administrators-lifecycle.spec.ts:254`,
  `src/admin-staff-administrators-lifecycle.spec.ts:327` y
  `src/admin-staff-administrators-lifecycle.spec.ts:457`.
- El reporte documenta RED/GREEN y verificaciones del fix en
  `.superpowers/sdd/2026-07-25-staff-administrators-management/task-4-report.md:204`.

La revisión fue estática según la instrucción del paquete; no se relanzaron
tests, build ni formato.
