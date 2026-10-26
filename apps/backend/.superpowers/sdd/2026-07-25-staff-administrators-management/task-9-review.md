# Task 9 — Revisión independiente

## Veredictos

- **Especificación:** ❌
- **Calidad:** Findings
- **Gate:** Rejected

## Hallazgos

### [Important] La pantalla autorizada con `add_admin` depende de un catálogo protegido por `view_admin`

**Referencias:**

- `FE:src/routers/routes.tsx:64-93`
- `FE:src/features/users/add-admin/AddAdmin.tsx:13-32,61-83`
- `FE:src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx:46-92,220-242`
- `FE:src/features/users/staff-administrators/hooks/useStaffAdministrators.ts:69-73`
- `FE:src/features/users/staff-administrators/services/staff-administrators.service.ts:36-41`
- `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts:31-40,43-55,58-61`

La ruta de creación exige únicamente `add_admin`, y el propio formulario usa
esa clave para decidir si permite crear. Sin embargo, `AddAdmin` ejecuta
incondicionalmente `useStaffAdministratorRoles()`, cuyo endpoint
`GET /admin/staff-administrators/roles` exige `view_admin` en el backend. Las
claves son permisos independientes y el reemplazo de permisos por rol permite
configurarlas por separado.

Por tanto, una cuenta legítimamente autorizada con `add_admin` pero sin
`view_admin` puede entrar en la ruta, pero recibe 403 al cargar roles.
`AddAdmin` convierte el error en `rolesLoading=true` para el formulario, y
`CreateStaffAdministratorForm` deshabilita permanentemente todos los campos y
el submit. El flujo de creación requerido queda inutilizable aunque el POST sí
autorizaría a ese actor.

El mismo desacople añade permisos no declarados al diálogo: aunque el botón
comprueba `view_permissions` y el PUT comprueba
`manage_admin_permissions`, la herramienta vive detrás de una ruta
`add_admin` y no puede obtener opciones sin `view_admin`. En la práctica no
está disponible por las claves indicadas en el brief, sino por una combinación
adicional de permisos.

El gate requiere alinear el contrato de acceso al catálogo y la ubicación de
la herramienta con los permisos de las operaciones que consumen los roles.
Ocultar el formulario o mantenerlo deshabilitado no resuelve que el backend
autorice la creación pero la UI no pueda construir un payload válido.

### [Important] Un error de refresco de Access conserva acciones habilitadas aunque la pantalla afirma lo contrario

**Referencias:**

- `FE:src/hooks/useAccess.ts:8-18`
- `FE:src/features/users/add-admin/AddAdmin.tsx:13-32,37-59,68-88`
- `FE:src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx:46-92`
- `FE:src/features/users/staff-administrators/components/StaffRolePermissionsDialog.tsx:90-127,190-275`

`useAccess()` usa `staleTime: 0`, fuerza refetch al montar y conserva el dato
anterior durante un refetch. `AddAdmin` deriva `canCreate`,
`canViewPermissions` y `canManagePermissions` exclusivamente de
`accessQuery.data`, sin invalidarlos cuando `accessQuery.isError` es verdadero.

Si Access ya está en caché y el refetch falla, TanStack conserva ese dato:
el formulario sigue recibiendo `canCreate=true`, el botón del diálogo continúa
visible y el diálogo puede seguir recibiendo `canManage=true`. A la vez, la UI
muestra literalmente que “Las acciones permanecen deshabilitadas”, pero el
estado de error no participa en ninguna de esas decisiones.

El backend todavía puede rechazar una acción cuyo permiso haya sido revocado,
pero la disponibilidad exclusiva exigida por el brief no se cumple y la
pantalla no opera fail-closed cuando declara que no pudo verificar al actor.
Las capacidades deben derivarse solo de un estado Access aceptado por la
política de la pantalla, y el error debe anularlas aunque exista dato retenido.

### [Important] El reemplazo completo puede enviarse desde una respuesta en caché mientras se refresca

**Referencias:**

- `FE:src/features/users/staff-administrators/hooks/useStaffAdministrators.ts:29-36,76-81`
- `FE:src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx:83-90`
- `FE:src/features/users/staff-administrators/components/StaffRolePermissionsDialog.tsx:54-88,170-177,190-250,258-269`
- `FE:src/features/users/staff-administrators/contracts/staff-administrator-form.contract.ts:100-124`

La vista previa del formulario y el diálogo comparten la query
`["staff-role-permissions", roleId]`. Al seleccionar en el diálogo un rol que
ya fue consultado, React Query puede entregar inmediatamente la respuesta
cacheada y refrescarla en segundo plano. En ese estado `isPending` es falso
aunque `isFetching` sea verdadero.

El diálogo solo usa `isPending` para el indicador y para deshabilitar Guardar.
En consecuencia, inicializa los checkboxes desde el dato retenido, muestra
también un `affectedActiveAccounts` retenido y permite ejecutar el PUT antes
de que termine el GET actual. Como el cuerpo representa un reemplazo completo,
un clic rápido puede reponer permisos antiguos y descartar cambios realizados
por otro actor. Además, si el usuario modifica una casilla durante el refetch,
el efecto de líneas 81-88 reemplaza su borrador cuando llega la respuesta.

Debe distinguirse carga inicial de refetch autoritativo y bloquear edición y
guardado hasta inicializar un borrador con la respuesta actual. Una prueba
pura del selector de IDs no cubre esta carrera de caché/UI.

### [Important] `resetForm()` no elimina las contraseñas del estado de la mutación

**Referencias:**

- `FE:src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx:53-80`
- `FE:src/features/users/staff-administrators/hooks/useStaffAdministrators.ts:84-91`
- `FE:src/features/users/staff-administrators/contracts/staff-administrator-form.contract.test.mjs:85-95`
- `FE:node_modules/.pnpm/@tanstack+query-core@5.101.4/node_modules/@tanstack/query-core/src/mutation.ts:352-374,402-418`
- `FE:node_modules/.pnpm/@tanstack+query-core@5.101.4/node_modules/@tanstack/query-core/src/mutationObserver.ts:119-125`

El éxito sí vacía los siete campos de Formik, pero el payload completo se
entrega como `variables` a `useMutation`. La versión instalada de TanStack
guarda esas variables al pasar a `pending` y el reducer de `success` conserva
el estado previo mediante `...state`; solo el estado inicial tiene
`variables: undefined`. Ni el componente ni el hook reinician o retiran esa
mutación.

Así, mientras el formulario siga montado, la mutación exitosa conserva en
memoria `email`, `password` y `confirmPassword`. Esto contradice la garantía
del brief de que después del éxito email y contraseñas se hayan ido. La prueba
titulada como reset sensible solo compara el objeto de valores iniciales; no
inspecciona la mutación que recibió las credenciales.

El flujo debe retirar de forma explícita y oportuna el estado de mutación
sensible después de completar las invalidaciones, y la evidencia debe cubrir
el límite real de submit/éxito, no únicamente el helper de valores vacíos.

## Conformidad restante revisada

Fuera de los hallazgos bloqueantes, la inspección estática confirmó que:

- el formulario declara exactamente `firstName`, `lastName`, `email`, `phone`,
  `password`, `confirmPassword` y `staffRoleId`, y el selector cerrado del
  payload omite el teléfono vacío;
- Yup reproduce la política backend de teléfono de nueve dígitos y contraseña
  de ocho caracteres con minúscula, mayúscula, número y símbolo, exige
  confirmación coincidente y rol;
- los roles recibidos se filtran defensivamente por el nombre exacto
  `Suspendido`, tanto para crear como para administrar permisos;
- la vista previa consulta únicamente cuando el actor tiene
  `view_permissions` y muestra permisos asignados agrupados por módulo;
- el diálogo comunica el impacto compartido, muestra
  `affectedActiveAccounts`, permite construir `{ permissionIds: [] }` y no
  introduce `accountId`;
- los errores de creación y guardado se presentan con mensajes seguros, sin
  renderizar detalles crudos ni registrar payloads;
- los siete archivos heredados indicados en el brief no existen, y la
  auditoría estática actual no encontró endpoints heredados,
  `PermissionAssigner` ni asignación `accountId` + `permissionIds` bajo
  `src/features/users`;
- la composición nueva conserva `AddAdmin` y no modifica la página de lista.

## Evaluación de evidencia

Las pruebas puras cubren correctamente payload, validación, valores iniciales,
selección e impacto textual, pero no ejercitan la composición React, los
estados de caché/refetch, las combinaciones reales de permisos entre ruta y
endpoint ni la retención del payload por `useMutation`. Por eso los resultados
declarados GREEN 35/35, TypeScript estricto y Vite no demuestran los cuatro
comportamientos bloqueantes.

La revisión fue estática y abarcó íntegramente `task-9-brief.md`,
`task-9-report.md`, `task-9-review-package.md`, `AddAdmin`, ambos componentes,
contratos y pruebas de Tasks 7/9, hooks, servicio, rutas, Access y la autoridad
backend de DTO/controlador/repositorio. No se relanzaron pruebas, TypeScript,
build, lint ni formato, conforme a la instrucción expresa. La evidencia RED y
GREEN histórica se acepta como evidencia declarada; el gate se rechaza por el
estado actual del código.
