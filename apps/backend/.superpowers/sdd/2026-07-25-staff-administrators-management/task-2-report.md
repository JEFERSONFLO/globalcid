# Task 2 — Contratos, listado, detalle y opciones de rol

## Estado

Completada. Se implementó el módulo aislado de consultas de administradores
Staff con:

- `GET /admin/staff-administrators`
- `GET /admin/staff-administrators/roles`
- `GET /admin/staff-administrators/:id`

Los tres handlers llevan metadata `ADMIN_PERMISSION_KEY = 'view_admin'`.
`roles` está declarado antes de `:id`.

El módulo nuevo permanece aislado y no fue importado por `AdminModule`.

## Archivos modificados

Se crearon:

- `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- `src/presentation/rest/admin/staff-administrators/admin-staff-management.module.ts`
- `src/admin-staff-administrators-query.spec.ts`
- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-2-report.md`

No se modificó `prisma/schema.prisma`, no se instalaron dependencias y no se
modificó `src/presentation/rest/admin/admin.module.ts`.

## Evidencia TDD

### RED

Comando:

```text
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts
```

Resultado esperado observado:

```text
FAIL src/admin-staff-administrators-query.spec.ts
TS2307: Cannot find module
  staff-administrators.use-case
  prisma-staff-administrators.repository
  staff-administrators.controller
Test Suites: 1 failed, 1 total
Exit code: 1
```

La prueba se escribió antes de los archivos de producción y falló porque la
funcionalidad aún no existía.

### GREEN

Mismo comando después de la implementación mínima:

```text
PASS src/admin-staff-administrators-query.spec.ts
Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Snapshots:   0 total
Exit code: 0
```

Las pruebas cubren las cinco conductas obligatorias:

- pagina y filtra `StaffAccount` sin secretos;
- busca por nombre, apellido o email normalizado;
- excluye `Suspendido` de roles seleccionables;
- responde `STAFF_ADMIN_NOT_FOUND` para un id inexistente;
- no selecciona password, OTP, `lockUntil` ni token.

Además, una sexta prueba inspecciona la metadata de los tres handlers y exige
`view_admin`.

Verificación fresca antes del cierre:

```text
Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Time:        6.366 s
Exit code: 0
```

## Evidencia de build

Comando:

```text
npm run build
```

Resultado fresco:

```text
> nest build
Exit code: 0
```

## Forma de respuesta pública

Listado:

```ts
{
  data: Array<{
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
  }>;
  meta: {
    total: number;
    page: number;
    limit: number;
    lastPage: number;
  };
}
```

El detalle devuelve el mismo objeto público de administrador. Las fechas se
serializan como ISO 8601. Roles devuelve únicamente:

```ts
Array<{ id: string; name: string }>
```

con `isActive: true` y nombre distinto de `Suspendido`.

## Autorrevisión

- El repositorio consulta exclusivamente `staffAccount`, `staffUser` y
  `staffRole`.
- La selección Prisma es positiva y cerrada; no incluye password, campos OTP,
  bloqueo, remember token, sesiones ni otros tokens.
- La búsqueda recorta y normaliza a minúsculas el término, y usa comparación
  `insensitive` sobre email, nombre y apellido.
- Se aplican `skip`, `take`, `orderBy: { created_at: 'desc' }` y `count` con el
  mismo filtro.
- El DTO limita `page >= 1`, `limit` entre 1 y 100, valida `Status` y UUID de
  rol.
- No existe autorización por nombre de rol; los endpoints dependen de
  `AdminAuthorized('view_admin')`.
- La revisión textual focalizada devolvió `NO_FORBIDDEN_MATCHES` para tablas y
  campos prohibidos, y `NOT_WIRED_IN_ADMIN_MODULE`.

## Preocupaciones

- Por requisito de Task 2, el módulo todavía no está conectado a
  `AdminModule`; las rutas no estarán activas en la aplicación hasta Task 6.
- Las pruebas de esta tarea son unitarias con cliente Prisma simulado; no se
  ejecutó una prueba contra una base de datos real.
- El schema permite que `staffUser` o `staffRole` sean nulos. El listado
  excluye esas cuentas; el detalle conserva `STAFF_ADMIN_NOT_FOUND` porque una
  cuenta incompleta no puede satisfacer la forma pública requerida.
- Git no estuvo disponible en el entorno, por lo que no se creó commit.

## Fix round 1

### Hallazgo corregido

`list()` permitía que Prisma devolviera una cuenta sin `staffUser` o sin
`staffRole`; posteriormente `toSummary()` lanzaba `STAFF_ADMIN_NOT_FOUND` y
derribaba la página completa. El `where` base ahora exige ambas relaciones:

```ts
staffUser: {
  is: {
    staffRole: { isNot: null },
  },
}
```

El filtro se construye una sola vez y el mismo objeto `where` se entrega a
`findMany` y `count`. Cuando existe `roleId`, se añade al mismo filtro
relacional. `findOne` conserva la respuesta `STAFF_ADMIN_NOT_FOUND` para un
registro inexistente o incompleto.

### Prueba TDD

Se añadió primero:

```text
excluye del listado cuentas sin StaffUser o StaffRole
```

RED con la implementación anterior:

```text
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts

FAIL src/admin-staff-administrators-query.spec.ts
Expected: { staffUser: { is: { staffRole: { isNot: null } } } }
Received: {}
Test Suites: 1 failed, 1 total
Tests:       1 failed, 6 passed, 7 total
Exit code: 1
```

GREEN después de la corrección:

```text
npm test -- --runInBand src/admin-staff-administrators-query.spec.ts

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
Snapshots:   0 total
Time:        9.551 s
Exit code: 0
```

Build:

```text
npm run build

> nest build
Exit code: 0
```

No se abordó el hallazgo arquitectónico de severidad baja en esta ronda.
