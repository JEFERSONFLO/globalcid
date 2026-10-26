# Task 2 — Revisión

## Veredictos

- **Especificación:** ✅
- **Calidad:** Findings

## Hallazgos

1. **Severidad media — Una relación Staff incompleta derriba todo el listado con
   un 404.** `list()` pagina todas las filas de `StaffAccount` y transforma el
   resultado completo con `accounts.map(...)`; `toSummary()` lanza
   `STAFF_ADMIN_NOT_FOUND` cuando falta `staffUser` o `staffRole`
   (`src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts:40`,
   `:54`, `:139-144`). Ambas relaciones son opcionales en el modelo
   (`prisma/schema.prisma:94`, `:157`). Por tanto, una sola cuenta válida como
   `StaffAccount` pero incompleta hace que `GET /admin/staff-administrators`
   responda 404 en vez de entregar una página; además no existe prueba para ese
   caso. El listado debería definir y aplicar una política consistente
   (por ejemplo, filtrar las relaciones incompletas en el mismo `where` usado
   para `findMany` y `count`, o devolver un error de integridad que no simule que
   el recurso solicitado no existe).

2. **Severidad baja — La capa de aplicación queda acoplada directamente a
   Prisma y el contrato invierte la dirección de dependencias.**
   `StaffAdministratorsUseCase` importa e inyecta
   `PrismaStaffAdministratorsRepository`, a la vez que implementa el contrato
   destinado al repositorio
   (`src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts:4`,
   `:8`, `:11`). A su vez, el contrato de dominio importa tipos desde
   `aplication`
   (`src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts:1-6`).
   Esto vuelve el contrato intercambiable solo nominalmente y dificulta probar
   el caso de uso aislado. Conviene que el caso de uso dependa de un token/puerto
   abstracto y que los tipos compartidos no hagan que dominio dependa de
   aplicación.

## Cobertura de la revisión

Se revisaron íntegramente el brief, el reporte, el paquete y los siete archivos
listados. No se reejecutaron tests. La selección pública es cerrada y no expone
secretos; las consultas usan exclusivamente modelos Staff; los tres handlers
declaran `view_admin`; `roles` precede a `:id`; y el módulo permanece fuera de
`AdminModule`. La evidencia registrada incluye RED, GREEN y build.
