# Task 8 — Listado y ciclo de vida en frontend

Fecha: 2026-07-25

## Estado

Implementación frontend completada y verificada en el root indicado por el
brief.

La pantalla de administradores dejó de usar listado, filtros, estados,
eliminación, acciones masivas, avatar y exportación simulados. Ahora consume
exclusivamente los contratos, servicios y hooks Staff canónicos de Task 7.

## Archivos

Frontend:

- `src/features/users/admin/pages/AdminPage.tsx`
- `src/features/users/staff-administrators/components/StaffAdministratorStatusDialog.tsx`
- `src/features/users/staff-administrators/components/ReactivateStaffAdministratorDialog.tsx`
- `src/features/users/staff-administrators/components/ChangeStaffRoleDialog.tsx`
- `src/features/users/staff-administrators/contracts/staff-administrators.contract.ts`
- `src/features/users/staff-administrators/contracts/staff-administrators.contract.test.mjs`
- `src/interfaces/access.interface.ts`

Backend SDD:

- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-8-report.md`

`src/routers/routes.tsx` no se modificó en Task 8: la ruta
`/users/add-admins` ya conserva `requiredPermissions: ["view_admin"]`.

## Listado y filtros

`AdminPage` usa `useStaffAdministrators` con estado controlado server-side
para:

- `page`;
- `limit`;
- `search`;
- `status`;
- `roleId`.

Cambiar búsqueda, estado, rol o límite vuelve a la primera página. La tabla
renderiza nombre completo, email, teléfono, rol, estado, último acceso y fecha
de creación. Los estados usan las etiquetas exactas:

| Backend | UI |
| --- | --- |
| `Active` | Activo |
| `Suspended` | Suspendido |
| `Deleted` | Eliminado |
| `PENDING` | Pendiente |
| `Inactive` | Inactivo |

No se renderizan contraseña, confirmación de contraseña, OTP ni otros datos
sensibles.

## Acciones y permisos

Cada fila obtiene sus decisiones exclusivamente mediante
`getStaffAdministratorActions`, usando:

- ID de cuenta actual proporcionado por `useAccess`;
- ID y estado del target;
- objetos de permiso `{ key }` proporcionados por `useAccess`.

La UI solo ofrece, cuando corresponde:

- cambiar rol;
- suspender;
- eliminar;
- reactivar.

Suspender y eliminar usan `StaffAdministratorStatusDialog`, con confirmación
explícita y mutación real. Reactivar usa
`ReactivateStaffAdministratorDialog`; el botón de confirmación permanece
deshabilitado hasta seleccionar un rol permitido. Cambiar rol usa
`ChangeStaffRoleDialog`; solo confirma para un target `Active` y un rol válido
distinto del actual.

Los roles se obtienen con `useStaffAdministratorRoles`. Aunque el backend ya
excluye el rol técnico, `isAssignableStaffRole` rechaza defensivamente el
nombre exacto `Suspendido` tanto en filtros como en diálogos.

No hay escrituras optimistas. Los hooks de Task 7 invalidan las queries
correspondientes después de una mutación confirmada.

## Manejo de errores

Los errores de listado y roles muestran mensajes seguros, sin propagar
detalles del backend. El listado ofrece un botón accesible de reintento.

Los errores de mutación:

- no cierran el diálogo;
- no cambian página, límite, búsqueda, estado ni rol;
- muestran un snackbar genérico de error;
- no simulan éxito ni modifican filas localmente.

## Identidad actual fail-closed

El tipo de acceso admite `accountId?: string`, pero el backend actual de
`GET /admin/my/access` devuelve únicamente `role` y `permissions`.

Para no tratar erróneamente la cuenta propia como un target ajeno:

- `getStaffAdministratorActions` acepta identidad ausente y devuelve todas las
  acciones deshabilitadas;
- `AdminPage` muestra una advertencia segura si no recibe `accountId`.

Esto conserva la seguridad, pero las acciones permanecerán ocultas hasta que
el contrato de acceso existente incluya el ID de `StaffAccount`. No se tocó el
backend por la restricción de Task 8.

## Evidencia TDD

### RED 1 — rol técnico

Se añadió primero una prueba que importa y ejercita
`isAssignableStaffRole`.

Comando:

```powershell
npm test
```

Resultado observado:

```text
SyntaxError: ... does not provide an export named 'isAssignableStaffRole'
tests 12
pass 11
fail 1
```

Después se implementó el helper mínimo. La suite pasó 21/21.

### RED 2 — identidad ausente

Se añadió una prueba que exige cero acciones cuando no se puede identificar la
cuenta actual.

Resultado observado:

```text
Expected canEdit/canChangeRole/canSuspend/canDelete false
Actual   canEdit/canChangeRole/canSuspend/canDelete true
tests 22
pass 21
fail 1
```

Después se implementó el retorno fail-closed mínimo.

### GREEN final

```powershell
npm test
```

Resultado:

```text
tests 22
pass 22
fail 0
```

La suite cubre self target, todos los estados, cada permiso aislado,
permisos ausentes, reactivación sin/con rol y exclusión defensiva del rol
`Suspendido`.

## Verificación

### TypeScript focalizado

Se compiló en modo estricto el contrato, servicio, hooks, los tres diálogos y
`AdminPage`.

Resultado: código de salida 0, sin diagnósticos.

### Vite

```powershell
.\node_modules\.bin\vite.cmd build
```

Resultado: código de salida 0; 14332 módulos transformados y bundle generado.

Vite emitió dos warnings preexistentes/no bloqueantes:

- `node-xlsx` importa `fs`, externalizado para compatibilidad del navegador;
- el chunk principal supera 2000 kB.

### Build completo del repositorio

```powershell
npm run build
```

El `tsc -b` global falla antes de ejecutar Vite por errores fuera de los
archivos Task 8:

- imports/estado sin uso en company list y all-users;
- firma de formatter incompatible en `DriversStatusWidget.tsx`;
- propiedad `&:hover` incompatible en `RolesPage.tsx`;
- prop `actions` inexistente en `ReusableForm.tsx`;
- import y prop sin uso en `ui/Tables/DataTable.tsx`.

El TypeScript focalizado de Task 8 y el Vite build exigido sí pasan.

### ESLint

El ejecutor ESLint no alcanza a analizar los archivos:

```text
TypeError: expand is not a function
```

La investigación reproducible mostró que el árbol local enlaza
`minimatch@3.1.5` con `brace-expansion@5.0.8`, aunque requiere `^1.1.7`;
`npm ls` marca esa dependencia como `invalid`. No se modificaron dependencias,
lockfiles ni `node_modules`, conforme a la restricción de no instalar.

## Auditoría de alcance

Las búsquedas focalizadas confirmaron:

- sin `console.log` ni `console.error` en el UI tocado;
- sin `window.confirm`, acciones masivas ni exportación simulada;
- sin endpoints heredados `/admin/user`;
- sin `onMutate` ni `setQueryData` en el módulo Staff;
- sin contraseña/OTP en `AdminPage` ni diálogos;
- ruta protegida por `view_admin`.

No se instalaron paquetes, no se modificó backend, no se crearon endpoints, no
se tocó schema y no se creó commit.

## Revisión independiente

La revisión final inspeccionó directamente los archivos del working tree y el
brief. Tras contrastar una observación inicial con los contratos canónicos de
Tasks 4 y 7, el reviewer la retiró: la autoprotección se exige para cambio de
rol, suspensión y eliminación; la reactivación se determina por estado y
permiso.

Veredicto final: sin hallazgos Critical, Important ni Minor para Task 8.

## Fix round 1

### Hallazgo atendido

La implementación inicial esperaba `accountId` dentro de la respuesta de
`useAccess`, pero `GET /admin/my/access` devuelve únicamente rol y permisos.
Por ello las acciones quedaban permanentemente ocultas aunque la sesión fuera
válida.

### Corrección

- `AdminPage` compone ahora:
  - el ID actual desde `userMe()` / query `["user"]`, cuyo
    `UserResponse.id` es el `StaffAccount.id`;
  - las claves de permisos exclusivamente desde `useAccess()`.
- `RolePermissionsResponse` dejó de declarar el `accountId` inexistente.
- `getStaffAdministratorActionsForProfile` adapta el estado del perfil a
  `getStaffAdministratorActions`.
- El adaptador opera fail-closed cuando el perfil está cargando o falló,
  incluso si TanStack Query conserva datos de una carga anterior.
- `AdminPage` considera carga tanto `isPending` como `isFetching`, muestra un
  aviso temporal y ofrece un reintento accesible después de un error.
- Se eliminó del fetch de perfil el log que imprimía la respuesta completa,
  porque AdminPage ahora ejecuta esa consulta.

No se modificó backend ni se añadió un endpoint.

### TDD RED/GREEN

Primer RED:

```text
SyntaxError: ... does not provide an export named
'getStaffAdministratorActionsForProfile'
tests 12
pass 11
fail 1
```

Después de crear el adaptador mínimo, la suite pasó 23/23. La prueba usa una
respuesta Access de prueba con un `accountId` deliberadamente igual al target,
pero entrega al adaptador únicamente `accessResponse.permissions`; las
decisiones siguen el ID del perfil y protegen el self target.

La revisión detectó después el caso de datos retenidos por TanStack Query tras
un refetch fallido. Se amplió primero la prueba para entregar:

```text
profile.id = retained-profile-account
loading = false
failed = true
```

Segundo RED:

```text
expected all actions false
actual canEdit/canChangeRole/canSuspend/canDelete true
tests 23
pass 22
fail 1
```

El adaptador se cambió para ignorar cualquier perfil cuando `loading` o
`failed` sea verdadero. GREEN final de la suite: 23/23.

### Auditoría

La búsqueda focalizada confirma que `accountId` ya no aparece en
`AdminPage`, el contrato de acceso ni el código de producción Staff. Solo
permanece en el fixture engañoso de la prueba que demuestra que no se usa.

La revisión independiente final confirmó:

- identidad proveniente exclusivamente del perfil;
- permisos provenientes exclusivamente de Access;
- fail-closed durante carga, refetch y error, incluidos datos retenidos;
- UX de carga/error/reintento coherente;
- ningún hallazgo Critical, Important o Minor.

## Fix round 2

### Hallazgo atendido

La query de perfil `["user"]` conserva el `StaffAccount.id` durante cinco
minutos. La limpieza de sesión inicial retiraba access, auth-session y
permission, pero no perfil. Un cambio rápido de cuenta podía combinar el ID
anterior con permisos de la cuenta nueva y debilitar la protección self en la
UI.

### Política central de caché privada

`src/services/queryClient.ts` exporta ahora una única definición:

```text
access      -> ["access"]
authSession -> ["auth-session"]
permission  -> ["permission"]
profile     -> ["user"]
```

`clearPrivateSessionCache(client)` elimina esas cuatro familias y admite un
`QueryClient` explícito para pruebas reales.

Los consumidores de perfil, access y sesión usan las claves centrales:

- `src/features/Perfil/hook/useUserMe.ts`;
- `src/hooks/useAccess.ts`;
- `src/hooks/useAuthCheck.ts`.

Las invalidaciones del perfil también reutilizan la clave central.

### Logout y 401

`clearPrivateSessionCacheForLogout(error, client)` aplica
`getLogoutOutcome`:

- éxito sin error: limpia;
- 401: limpia;
- 403: no limpia;
- fallo de red: no limpia.

`logoutservice` usa esa función tanto para respuesta exitosa como para errores.
Los errores 403/red se vuelven a lanzar para mantener la sesión y permitir
reintento.

El interceptor Axios de respuestas 401 no pertenecientes al contrato de auth:

1. limpia las cuatro familias privadas, incluido perfil;
2. vuelve a escribir únicamente el sentinel no sensible
   `auth-session = { ok: false }`.

No se modificó backend.

### TDD RED/GREEN

Se creó
`src/features/auth/logout/private-session-cache.test.mjs` y se registró en
`npm test`.

Primer RED con un `QueryClient` real:

```text
Expected auth-session undefined
Actual { ok: true }
tests 24
pass 23
fail 1
```

La causa era que la función ignoraba el cliente entregado y operaba sobre el
singleton. Después de parametrizarla e incluir `["user"]`, la prueba aprobó y
confirmó además que una query pública permanece intacta.

Segundo RED:

```text
SyntaxError: ... does not provide an export named
'clearPrivateSessionCacheForLogout'
tests 24
pass 23
fail 1
```

Después de implementar la política de resultado de logout:

```text
tests 26
pass 26
fail 0
```

Los casos nuevos ejercitan directamente:

- eliminación de access/session/permission/profile;
- preservación de caché pública;
- preservación total ante 403;
- preservación total ante fallo de red;
- limpieza tras éxito;
- limpieza tras 401.

Durante GREEN, el runner Node requirió la extensión `.ts` explícita en el
import de `logout.contract`; se corrigió únicamente esa resolución. El
frontend ya tiene `allowImportingTsExtensions: true`.

### Revisión

La revisión independiente confirmó:

- eliminación exacta de `["user"]` junto a las demás familias privadas;
- logout éxito/401 y 401 global correctamente conectados;
- ninguna limpieza en 403/red;
- sentinel `{ ok: false }` seguro después del 401 global;
- claves centrales usadas por los consumidores;
- flujo de dependencias acíclico;
- prueba válida con `QueryClient` real;
- ningún hallazgo Critical, Important o Minor.
