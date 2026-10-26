# Task 9 — Formulario Staff y permisos por rol

Fecha: 2026-07-25

## Estado

Implementación frontend completada en el root indicado por el brief.

`AddAdmin` compone ahora exclusivamente el formulario Staff y el diálogo de
permisos por rol sobre los contratos, servicios y hooks canónicos de Task 7.
Los flujos heredados de creación y permisos directos por cuenta fueron
retirados después de verificar la nueva composición con TypeScript estricto.

## Archivos

Frontend creados:

- `src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx`
- `src/features/users/staff-administrators/components/StaffRolePermissionsDialog.tsx`
- `src/features/users/staff-administrators/contracts/staff-administrator-form.contract.ts`
- `src/features/users/staff-administrators/contracts/staff-administrator-form.contract.test.mjs`

Frontend modificados:

- `src/features/users/add-admin/AddAdmin.tsx`
- `package.json`

Frontend eliminados después del reemplazo:

- `src/features/users/add-admin/components/PermissionAssigner.tsx`
- `src/features/users/add-admin/form/initialValues.ts`
- `src/features/users/add-admin/form/sections.tsx`
- `src/features/users/add-admin/form/validationSchema.ts`
- `src/features/users/add-admin/services/admin.service.ts`
- `src/features/users/add-admin/hook/useAdmin.ts`
- `src/features/users/add-admin/types/admins.types.ts`

SDD:

- `.superpowers/sdd/2026-07-25-staff-administrators-management/task-9-report.md`

## Formulario de creación

El formulario usa Formik y Yup sin dependencias nuevas. Sus únicos campos son:

```text
firstName
lastName
email
phone (opcional)
password
confirmPassword
staffRoleId
```

El payload se construye mediante el selector cerrado de Task 7; un teléfono
vacío se omite. No existen campos DNI, dirección ni nombres `snake_case`.

La validación replica el DTO backend:

- teléfono omitido/vacío o exactamente 9 dígitos;
- contraseña de al menos 8 caracteres;
- al menos una minúscula, mayúscula, número y símbolo;
- confirmación coincidente;
- rol obligatorio.

Los roles proceden de `useStaffAdministratorRoles` y se filtran además con
`isAssignableStaffRole`, por lo que el nombre exacto `Suspendido` queda
bloqueado defensivamente.

Seleccionar un rol carga su respuesta agrupada mediante
`useStaffRolePermissions` cuando el actor puede consultar permisos. La vista
previa muestra los permisos asignados por módulo. Si el actor no tiene
`view_permissions`, el formulario informa de forma segura que la vista previa
no está disponible, sin intentar el endpoint protegido.

El submit usa `useCreateStaffAdministrator`. Durante carga de roles o envío,
los controles y confirmación permanecen deshabilitados. En éxito:

- muestra únicamente la confirmación segura
  `Administrador Staff creado correctamente.`;
- ejecuta `resetForm` con los siete campos vacíos;
- por tanto elimina de memoria de Formik correo, contraseña y confirmación.

Los errores de validación backend conocidos se convierten en mensajes por
campo. Los demás errores se muestran como mensaje global genérico; no se
renderiza el payload ni el detalle crudo del servidor.

## Permisos por rol

El botón y el diálogo solo están disponibles con `view_permissions`. Los
checkboxes y el guardado requieren además `manage_admin_permissions`.

El diálogo:

- selecciona exclusivamente roles activos/no técnicos recibidos por Task 7;
- carga módulos, permisos y estado `assigned`;
- agrupa visualmente los permisos por módulo;
- deriva la lista completa seleccionada;
- permite guardar una lista vacía;
- envía únicamente `{ permissionIds: string[] }`;
- muestra antes del guardado el número `affectedActiveAccounts`;
- declara explícitamente que el cambio afecta a todos los administradores que
  comparten el rol;
- bloquea otra vez cualquier response cuyo rol tenga el nombre exacto
  `Suspendido`;
- muestra feedback seguro y deja las invalidaciones a los hooks de Task 7.

No se implementaron permisos por cuenta ni se introdujo `accountId` en el
payload.

## Evidencia TDD

### RED 1 — contrato de formulario ausente

Primero se registró la nueva suite y se ejecutó:

```powershell
npm test
```

Resultado observado:

```text
ERR_MODULE_NOT_FOUND
Cannot find module .../staff-administrator-form.contract.ts
tests 27
pass 26
fail 1
```

La falla ocurrió por ausencia del contrato de producción. Después se
implementaron únicamente los helpers necesarios y la suite focalizada pasó
7/7.

### RED 2 — límite seguro de errores backend

Antes de crear UI se añadió la prueba del mapeo por campo/global.

Resultado observado:

```text
SyntaxError: ... does not provide an export named
'getSafeStaffAdministratorFormErrors'
tests 1
pass 0
fail 1
```

Después de implementar el helper mínimo, la suite focalizada pasó 8/8.

### RED 3 — normalización real del teléfono opcional

La revisión detectó que el helper puro aceptaba un teléfono compuesto solo por
espacios y lo omitía del payload, pero el schema Yup del componente todavía
intentaba compararlo contra los 9 dígitos. Se añadió primero una prueba contra
el schema Formik/Yup compartido.

Resultado observado:

```text
SyntaxError: ... does not provide an export named
'createStaffAdministratorValidationSchema'
tests 1
pass 0
fail 1
```

El schema se centralizó en el contrato y normaliza el teléfono con `trim`
antes de aplicar la expresión backend. GREEN focalizado: 9/9.

### GREEN final

```powershell
npm test
```

Resultado:

```text
tests 35
pass 35
fail 0
```

La suite nueva cubre:

- payload de creación exacto;
- teléfono opcional y política de 9 dígitos;
- normalización real del teléfono opcional en el schema Formik/Yup;
- política de contraseña backend;
- rol obligatorio;
- valores de reset sensibles;
- selección asignada por módulos;
- texto de impacto compartido;
- reemplazo completo, incluida lista vacía;
- ausencia de `accountId`;
- errores backend por campo y globales seguros.

Las suites previas de autenticación, sesión, caché privada y contrato Staff se
conservaron.

## TypeScript focalizado

Se ejecutó TypeScript estricto sobre:

- contratos de Tasks 7 y 9;
- servicio y hooks Task 7;
- ambos componentes Task 9;
- `AddAdmin`.

Comando:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/features/users/staff-administrators/contracts/staff-administrators.contract.ts src/features/users/staff-administrators/contracts/staff-administrator-form.contract.ts src/features/users/staff-administrators/services/staff-administrators.service.ts src/features/users/staff-administrators/hooks/useStaffAdministrators.ts src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx src/features/users/staff-administrators/components/StaffRolePermissionsDialog.tsx src/features/users/add-admin/AddAdmin.tsx
```

Resultado: código de salida 0, sin diagnósticos.

## Build

```powershell
.\node_modules\.bin\vite.cmd build
```

Resultado: código de salida 0; 14325 módulos transformados y bundle generado.

Warnings no bloqueantes ya conocidos:

- `node-xlsx` importa `fs`, externalizado para navegador;
- el chunk principal supera 2000 kB.

## Auditoría de retiro y seguridad

Se ejecutó el comando exacto del brief:

```powershell
rg -n "admin/user/create/admin|admin/user/assign/permissions|admin/user/admins/permissions|PermissionAssigner|accountId.*permissionIds" src/features/users
```

Resultado: cero coincidencias.

Otra búsqueda focalizada sobre los archivos nuevos confirmó cero coincidencias
para:

```text
console.log
console.error
dni
address
first_name
last_name
```

Los siete archivos heredados indicados por el brief ya no existen.

No se instalaron dependencias, no se modificó backend de aplicación, no se
crearon endpoints, no se tocaron lockfiles durante Task 9, no se escribieron
logs sensibles y no se creó commit. El frontend mantenía un working tree
ampliamente modificado por tareas previas; esos cambios se preservaron.

## Observaciones

No hay bloqueadores conocidos dentro del alcance de Task 9. El runner actual
permite pruebas puras de contrato pero no incluye una librería de interacción
React; por ello la integración visual se verificó con TypeScript estricto,
Vite y auditoría estática, mientras las políticas que gobiernan payload,
validación, reset, selección e impacto quedaron cubiertas por pruebas runtime.
