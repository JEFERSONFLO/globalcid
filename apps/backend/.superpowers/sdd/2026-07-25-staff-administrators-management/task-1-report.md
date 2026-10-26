# Task 1 — Catálogo de permisos y rol técnico Suspendido

## Estado

DONE

## Archivos modificados

- `prisma/admin-staff-rbac.catalog.ts`
  - Se añadieron al módulo `admins` los permisos `change_admin_role`,
    `suspend_admin`, `delete_admin` y `reactivate_admin`.
- `prisma/seed-admin-staff-rbac-permissions.ts`
  - Dentro de la transacción se crea o actualiza el rol exacto `Suspendido`
    como activo, con descripción técnica, y se eliminan todas sus relaciones
    de permisos.
  - La asignación del catálogo completo al rol `Administrador` se conserva.
- `src/admin-staff-rbac-catalog.spec.ts`
  - Se ampliaron las claves exigidas y se añadió una prueba con cliente Prisma
    falso que verifica que `Suspendido` termina sin permisos aunque parta con
    uno asignado.
- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-1-report.md`
  - Informe de la tarea.

## Evidencia TDD

### RED

Comando ejecutado:

```text
npm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts
```

Resultado: 1 suite fallida, 2 pruebas fallidas y 1 aprobada.

- El catálogo no contenía las cuatro claves nuevas requeridas.
- El falso almacenamiento mantuvo `legacy-permission` para `suspended-role`,
  demostrando que el seed no eliminaba sus relaciones.

### GREEN

Comando ejecutado después de la implementación y repetido como verificación
final:

```text
npm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts
```

Resultado final:

```text
Test Suites: 1 passed, 1 total
Tests:       3 passed, 3 total
Snapshots:   0 total
```

## Ejecuciones del seed

Primera ejecución:

```text
Seed Staff RBAC completado: 12 módulos y 39 permisos asignados al rol Administrador.
```

Segunda ejecución:

```text
Seed Staff RBAC completado: 12 módulos y 39 permisos asignados al rol Administrador.
```

Ambas finalizaron con código de salida 0.

## Autorrevisión

- No se modificó `prisma/schema.prisma`; la comprobación final registró SHA-256
  `D9FE3FB8F42397DD37450676C4642803277F088C95757823D3B626A2E7E3BD54`.
- Los cambios funcionales se limitaron al catálogo Staff RBAC, su seed y su
  especificación asociada.
- No se instalaron dependencias, no se registraron datos sensibles y no se
  ejecutaron commits.

## Preocupaciones

Ninguna. El seed conserva su requisito previo existente de que el rol
`Administrador` ya esté presente; las dos ejecuciones reales realizadas lo
confirmaron disponible.
