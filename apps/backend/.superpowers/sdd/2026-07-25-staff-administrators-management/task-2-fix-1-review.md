# Task 2 — Fix round 1 review

- **Hallazgo original:** ADDRESSED
- **Nueva rotura Critical/Important:** Ninguna

El `where` base exige `staffUser` y `staffRole`, y el mismo objeto se entrega a
`findMany` y `count`
(`src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:40-50`,
`:91-101`). El filtro opcional por `roleId` se compone sobre esa misma relación,
sin eliminar la exclusión de relaciones incompletas. La prueba añadida verifica
la política base y que `count` reciba el mismo filtro
(`src/admin-staff-administrators-query.spec.ts:112-128`).

No se reejecutaron tests.
