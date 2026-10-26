# Task 7 — Contrato frontend, servicios y hooks Staff

Fecha: 2026-07-25

## Estado

Implementación completada en el frontend indicado por el brief.

Se añadieron los contratos tipados, funciones puras, servicios HTTP y hooks
TanStack Query para el módulo Staff. El script `npm test` conserva las suites
de autenticación/sesión y registra la nueva suite de contrato.

## Archivos

Frontend:

- `src/features/users/staff-administrators/contracts/staff-administrators.contract.ts`
- `src/features/users/staff-administrators/contracts/staff-administrators.contract.test.mjs`
- `src/features/users/staff-administrators/services/staff-administrators.service.ts`
- `src/features/users/staff-administrators/hooks/useStaffAdministrators.ts`
- `package.json` (únicamente se añadió la nueva suite al script `test` ya
  existente)

Backend:

- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-7-report.md`

## Contrato frontend

Los tipos reflejan los DTO y responses definitivos del backend:

- filtros `page`, `limit`, `search`, `status`, `roleId`;
- resumen Staff con `firstName`, `lastName`, `email`, `phone`, `avatar`,
  `status`, `role`, `lastLogin`, `createdAt`;
- respuesta paginada con `data` y `meta.total/page/limit/lastPage`;
- roles `{ id, name }`;
- permisos agrupados por módulo y `affectedActiveAccounts`;
- payloads de creación, edición, cambio de rol, reactivación y reemplazo de
  permisos.

`buildStaffAdministratorQuery` serializa únicamente filtros presentes, recorta
la búsqueda y omite búsquedas o roles vacíos.

`buildCreateStaffAdministratorPayload` produce exclusivamente:

```text
firstName
lastName
email
phone (opcional)
password
confirmPassword
staffRoleId
```

No propaga `dni`, `address`, `first_name` ni `last_name`. Un teléfono vacío se
omite para respetar el DTO opcional del backend.

`getStaffAdministratorActions`:

- vincula cada acción a su clave exacta:
  `update_admin`, `change_admin_role`, `suspend_admin`, `delete_admin`,
  `reactivate_admin`;
- en estado `Active` permite únicamente acciones autorizadas;
- impide cambiar el rol, suspender o eliminar la cuenta actual;
- en `Suspended` y `Deleted` solo puede ofrecer reactivación;
- en `PENDING` e `Inactive` no ofrece acciones;
- acepta tanto claves de permiso como objetos `{ key }`, formato devuelto por
  `useAccess`.

`canReactivateWithRole` exige un identificador de rol no vacío.

## Servicios

Todos los métodos usan como única raíz:

```text
/admin/staff-administrators
```

Métodos implementados:

| Método | Verbo y ruta |
| --- | --- |
| `list` | `GET /admin/staff-administrators` |
| `detail` | `GET /admin/staff-administrators/:id` |
| `roles` | `GET /admin/staff-administrators/roles` |
| `create` | `POST /admin/staff-administrators` |
| `update` | `PATCH /admin/staff-administrators/:id` |
| `changeRole` | `PATCH /admin/staff-administrators/:id/role` |
| `suspend` | `POST /admin/staff-administrators/:id/suspend` |
| `remove` | `DELETE /admin/staff-administrators/:id` |
| `reactivate` | `POST /admin/staff-administrators/:id/reactivate` |
| `getRolePermissions` | `GET /admin/staff-administrators/roles/:roleId/permissions` |
| `replaceRolePermissions` | `PUT /admin/staff-administrators/roles/:roleId/permissions` |

Los errores se propagan desde Axios. No se añadieron `catch`, conversiones a
`null` ni logs.

## Hooks y caché

Claves implementadas:

```ts
["staff-administrators", filters]
["staff-administrator", id]
["staff-administrator-roles"]
["staff-role-permissions", roleId]
```

Las consultas de detalle y permisos del rol usan `enabled: Boolean(id)` y
`enabled: Boolean(roleId)`, respectivamente.

Después de crear, actualizar, cambiar rol, suspender, eliminar o reactivar se
invalidan:

- el prefijo `["staff-administrators"]`;
- el detalle `["staff-administrator", id]`;
- `["staff-administrator-roles"]`.

Después de reemplazar permisos se invalidan:

- `["staff-role-permissions", roleId]`;
- `["staff-administrators"]`;
- `["access"]`.

No se implementaron escrituras optimistas de estado o rol.

## Evidencia TDD

### RED

Primero se creó
`staff-administrators.contract.test.mjs`, se registró en `package.json` y se
ejecutó:

```powershell
npm test
```

Resultado esperado observado:

```text
ERR_MODULE_NOT_FOUND
Cannot find module .../staff-administrators.contract.ts
tests 12
pass 11
fail 1
```

La suite falló por ausencia del contrato de producción, mientras las 11
pruebas previas de autenticación/sesión aprobaron.

### GREEN inicial

Después de implementar el contrato, `npm test` aprobó 18/18 pruebas.

Una revisión independiente detectó que el caso de permisos los suministraba
en conjunto y no protegía contra una clave vinculada a la acción equivocada.
Se añadieron casos independientes, uno por cada clave exacta, y casos
explícitos para `PENDING` e `Inactive`.

### GREEN final

```powershell
npm test
```

Resultado:

```text
tests 20
pass 20
fail 0
```

Esto incluye y preserva las suites existentes de autenticación y sesión.

## TypeScript focalizado

Se ejecutó el comando exacto del brief:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/features/users/staff-administrators/contracts/staff-administrators.contract.ts src/features/users/staff-administrators/services/staff-administrators.service.ts src/features/users/staff-administrators/hooks/useStaffAdministrators.ts
```

Resultado: código de salida 0, sin diagnósticos.

## Auditoría de alcance

La búsqueda focalizada no encontró:

- `console.log` o `console.error` dentro del módulo nuevo;
- rutas `/admin/*` distintas de `/admin/staff-administrators`.

No se instalaron dependencias, no se modificaron lockfiles, no se tocaron
pantallas/UI y no se creó commit. El frontend ya contenía numerosos cambios
ajenos sin confirmar; se preservaron y el trabajo se limitó a los archivos
enumerados arriba.

## Revisión

La revisión independiente confirmó:

- correspondencia entre tipos frontend y DTO/responses backend;
- URLs, verbos y payloads correctos;
- claves, gating e invalidaciones correctos;
- ausencia de actualizaciones optimistas, error swallowing y logs sensibles;
- ninguna incidencia crítica.

La única incidencia importante fue la granularidad inicial de las pruebas de
permisos/estados; quedó atendida con los casos añadidos y verificación GREEN
final.

## Observaciones

El brief exige pruebas automatizadas de las funciones puras, que quedaron
cubiertas. Los servicios y hooks se verificaron mediante TypeScript estricto,
inspección de contrato y revisión independiente; no se añadieron mocks de
Axios/TanStack Query ni archivos de prueba fuera del alcance indicado.
