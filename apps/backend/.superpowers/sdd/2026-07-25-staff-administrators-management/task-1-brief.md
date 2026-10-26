### Task 1: Catálogo de permisos y rol técnico Suspendido

**Files:**
- Modify: `prisma/admin-staff-rbac.catalog.ts`
- Modify: `prisma/seed-admin-staff-rbac-permissions.ts`
- Modify: `src/admin-staff-rbac-catalog.spec.ts`

**Interfaces:**
- Consumes: `ADMIN_STAFF_MODULES`, `ADMIN_STAFF_PERMISSIONS`.
- Produces: permisos `change_admin_role`, `suspend_admin`, `delete_admin` y
  `reactivate_admin`; rol exacto `Suspendido` sin permisos.

**Global constraints:**
- No modificar `prisma/schema.prisma`.
- No instalar dependencias.
- No usar `Account`, `User`, `Permission` ni `AdminAccess`.
- Seguir TDD: escribir prueba, verla fallar por el comportamiento ausente,
  implementar lo mínimo y volver a ejecutar.
- No registrar datos sensibles.
- No ejecutar commits: este workspace no tiene `.git` válido.

**Steps:**

1. Extender la prueba para exigir las cuatro claves nuevas.
2. Añadir una prueba con Prisma falso o una función extraída comprobable que
   verifique que el seed deja `Suspendido` sin relaciones aunque inicialmente
   tenga permisos.
3. Ejecutar:
   `npm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts`
   y comprobar RED por claves/comportamiento ausentes.
4. Añadir las cuatro entradas al módulo `admins`.
5. Dentro de la transacción del seed hacer `staffRole.upsert` por nombre exacto
   `Suspendido`, con `isActive: true` y descripción técnica, seguido de
   `stafRolePermission.deleteMany({ where: { staffRoleId } })`.
6. El rol `Administrador` conserva la asignación de todo el catálogo.
7. Ejecutar GREEN:
   `npm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts`.
8. Ejecutar el seed dos veces:
   `npm run seed:admin-staff-rbac`.
9. Auto-revisar que no se modificó `prisma/schema.prisma` y que el cambio está
   limitado a Staff RBAC.

**Report contract:**

Escribe el informe completo en
`.superpowers/sdd/2026-07-25-staff-administrators-management/task-1-report.md`.
Incluye estado `DONE`, `DONE_WITH_CONCERNS`, `NEEDS_CONTEXT` o `BLOCKED`;
archivos modificados; evidencia RED y GREEN; ambas salidas del seed; y
autorrevisión. En tu respuesta final devuelve solo estado, resumen de pruebas
y preocupaciones.
