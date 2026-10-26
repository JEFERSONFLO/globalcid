# Gestión de administradores Staff

**Fecha:** 2026-07-25  
**Estado:** Aprobado para planificación  
**Alcance:** Administradores del panel (`StaffAccount` y `StaffUser`). Los
usuarios normales (`Account` y `User`) quedan fuera de esta fase.

## Objetivo

Separar completamente la gestión de administradores Staff de la lógica de
dashboard, empresas, rutas y usuarios normales. El resultado debe permitir
listar, crear, actualizar, suspender, eliminar lógicamente, reactivar y cambiar
el rol de administradores con autorización Staff individual, revocación
inmediata de sesiones y contratos coherentes entre backend y frontend.

## Restricciones

- No modificar `prisma/schema.prisma`.
- No instalar dependencias.
- No usar `Account`, `User`, `Permission` ni `AdminAccess` para administrar
  cuentas Staff.
- Usar únicamente `StaffAccount`, `StaffUser`, `StaffRole`,
  `StaffPermission`, `StafRolePermission` y `AdminSession`.
- Mantener una sola sesión activa por administrador.
- No introducir bypass por nombre de rol.
- No registrar contraseñas, tokens, OTP ni payloads sensibles.
- Preservar cambios no relacionados de ambos worktrees.
- Implementar cada cambio de comportamiento con TDD.

## Arquitectura

El backend tendrá un módulo `AdminStaffManagementModule` independiente:

- `StaffAdministratorsController`: contratos HTTP exclusivos bajo
  `/admin/staff-administrators`.
- `StaffAdministratorsUseCase`: reglas y transiciones de negocio.
- `PrismaStaffAdministratorsRepository`: consultas y transacciones exclusivas
  de modelos Staff.
- DTOs propios para consulta, creación, actualización, cambio de rol,
  reactivación y permisos por rol.
- Pruebas unitarias y de contratos del módulo.

El frontend migrará sus páginas de listado y creación de administradores a los
nuevos endpoints. La lógica administrativa se retirará del `AdminController`
y del repositorio general que actualmente mezcla responsabilidades.

## API

### Administradores

| Método | Ruta | Permiso | Comportamiento |
|---|---|---|---|
| `GET` | `/admin/staff-administrators` | `view_admin` | Lista paginada con búsqueda y filtros por estado y rol. |
| `GET` | `/admin/staff-administrators/roles` | `view_admin` | Roles activos seleccionables; excluye `Suspendido`. |
| `GET` | `/admin/staff-administrators/:id` | `view_admin` | Devuelve detalle sin credenciales ni secretos. |
| `POST` | `/admin/staff-administrators` | `add_admin` | Crea `StaffAccount` y `StaffUser` con un rol activo. |
| `PATCH` | `/admin/staff-administrators/:id` | `update_admin` | Actualiza datos básicos de una cuenta no eliminada. |
| `PATCH` | `/admin/staff-administrators/:id/role` | `change_admin_role` | Cambia el rol de una cuenta activa. |
| `POST` | `/admin/staff-administrators/:id/suspend` | `suspend_admin` | Suspende, asigna rol técnico y revoca sesiones. |
| `DELETE` | `/admin/staff-administrators/:id` | `delete_admin` | Eliminación lógica, rol técnico y revocación de sesiones. |
| `POST` | `/admin/staff-administrators/:id/reactivate` | `reactivate_admin` | Exige y asigna un nuevo rol activo. |

Las rutas estáticas como `/roles` se declararán antes de `/:id` para evitar
colisiones de resolución.

### Permisos de roles

| Método | Ruta | Permiso | Comportamiento |
|---|---|---|---|
| `GET` | `/admin/staff-administrators/roles/:roleId/permissions` | `view_permissions` | Lista catálogo Staff y permisos asignados al rol. |
| `PUT` | `/admin/staff-administrators/roles/:roleId/permissions` | `manage_admin_permissions` | Reemplaza atómicamente las relaciones del rol. |

La actualización opera sobre `StafRolePermission`; nunca asigna permisos
directos a una cuenta. La respuesta incluye la cantidad de cuentas afectadas
porque todas las cuentas que comparten un rol reciben el cambio.

## Permisos Staff

El catálogo contendrá:

- `view_admin`
- `add_admin`
- `update_admin`
- `change_admin_role`
- `suspend_admin`
- `delete_admin`
- `reactivate_admin`
- `view_permissions`
- `manage_admin_permissions`

Las claves nuevas se añadirán al catálogo Staff existente y al seed
idempotente. El rol `Administrador` recibirá todas las relaciones del catálogo.

El seed también creará o normalizará el rol técnico `Suspendido`:

- nombre exacto `Suspendido`;
- `isActive: true`, porque debe poder relacionarse con una cuenta;
- descripción que indique su uso técnico;
- cero relaciones en `StafRolePermission`.

El rol `Suspendido` no aparecerá como opción de creación, reactivación o cambio
manual de rol.

## Reglas de negocio

### Creación

El payload contiene:

```ts
interface CreateStaffAdministratorDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  staffRoleId: string;
}
```

- El correo se normaliza a minúsculas y debe ser único.
- La contraseña debe coincidir con la confirmación y cumplir la política
  vigente del login administrativo.
- El rol debe existir, estar activo y no ser `Suspendido`.
- La cuenta nace con estado `Active`.

### Suspensión y eliminación lógica

- Un administrador no puede suspenderse ni eliminarse a sí mismo.
- Suspender cambia el estado a `Suspended`.
- Eliminar cambia el estado a `Deleted`; no elimina filas ni relaciones
  históricas.
- Ambas operaciones asignan el rol `Suspendido` y marcan todas las
  `AdminSession` de la cuenta como `isActive: false`.
- Estado, rol y sesiones se actualizan dentro de una única transacción.
- Una cuenta `Deleted` no admite actualización básica ni cambio de rol.

### Reactivación

- Solo admite cuentas `Suspended` o `Deleted`.
- Exige seleccionar explícitamente un nuevo `StaffRole`.
- El rol debe existir, estar activo y no ser `Suspendido`.
- Cambia el estado a `Active` y asigna el nuevo rol en una transacción.
- No restaura el rol anterior automáticamente.
- No crea una sesión; la persona debe iniciar sesión nuevamente.

### Cambio de rol

- Solo admite cuentas `Active`.
- No permite cambiar el rol de la cuenta autenticada que ejecuta la acción.
- No permite seleccionar `Suspendido`.
- Las sesiones activas de la cuenta afectada se revocan para que el nuevo
  contexto de permisos se aplique desde el próximo login.

### Permisos por rol

- El rol `Suspendido` no puede recibir permisos.
- Los IDs enviados deben pertenecer a `StaffPermission`.
- El reemplazo de permisos se realiza en una transacción mediante
  `deleteMany` y `createMany({ skipDuplicates: true })`.
- La interfaz advierte cuando el rol es compartido y muestra cuántas cuentas
  activas se verán afectadas.

## Respuestas y errores

Las respuestas nunca incluyen `password`, hashes, tokens, OTP, cookies ni
campos de bloqueo internos. Los errores usan HTTP y códigos estables:

- `400 INVALID_STATUS_TRANSITION`
- `400 PASSWORD_CONFIRMATION_MISMATCH`
- `400 TECHNICAL_ROLE_NOT_ASSIGNABLE`
- `403 SELF_ADMIN_ACTION_FORBIDDEN`
- `403 INSUFFICIENT_PERMISSIONS`
- `404 STAFF_ADMIN_NOT_FOUND`
- `404 STAFF_ROLE_NOT_FOUND`
- `409 STAFF_EMAIL_ALREADY_EXISTS`

Un fallo transaccional no debe dejar estado, rol y sesiones parcialmente
actualizados.

## Frontend

### Listado

La tabla usa paginación y filtros del servidor. Muestra:

- nombre completo;
- correo;
- teléfono;
- rol;
- estado;
- último acceso;
- fecha de creación.

Las acciones se muestran según los permisos del administrador conectado:

- editar;
- cambiar rol;
- suspender;
- eliminar lógicamente;
- reactivar.

Suspensión y eliminación requieren confirmación. Reactivación abre un diálogo
que obliga a seleccionar un rol activo. Los errores del backend se presentan
sin perder filtros ni página actual.

### Creación

El formulario antiguo se reemplaza por los campos exactos del contrato Staff.
No incluye DNI ni dirección. El rol es obligatorio y muestra una vista previa
de sus permisos. Tras crear la cuenta, correo y contraseña se limpian del
estado del formulario.

### Gestión de permisos

La interfaz deja explícito que los permisos pertenecen al rol, no a una cuenta.
Permite:

- seleccionar un rol no técnico;
- ver permisos agrupados por `StaffModule`;
- reemplazar la selección del rol;
- advertir cuántas cuentas comparten ese rol.

La caché de administradores, roles, detalle y acceso se invalida después de
cada mutación confirmada.

## Pruebas

### Backend

- Contratos y metadata de permisos por endpoint.
- Paginación, búsqueda y filtros.
- Exclusión del rol técnico en opciones.
- Creación válida, correo duplicado, contraseña desigual y rol inválido.
- Actualización básica y cambio de rol.
- Bloqueo de autoacciones.
- Suspensión y eliminación lógica atómicas.
- Revocación de todas las sesiones activas.
- Reactivación con rol obligatorio y sin restauración automática.
- Transiciones inválidas.
- Consulta y reemplazo atómico de permisos por rol.
- Prohibición absoluta de permisos para `Suspendido`.
- Ausencia de acceso a `Account`, `User`, `Permission` y `AdminAccess`.

### Frontend

- Payload de creación.
- Serialización de filtros y paginación.
- Decisiones de acciones según permisos y estado.
- Rol obligatorio para reactivar.
- Confirmaciones de suspensión y eliminación.
- Gestión de permisos orientada a rol y advertencia de impacto.
- Política de caché después de mutaciones.

### Verificación final

- Suite Jest completa y build Nest.
- `prisma validate` y `prisma migrate status`.
- Pruebas Node del frontend.
- TypeScript enfocado del módulo.
- Build Vite.
- Auditorías de endpoints antiguos, logs sensibles y referencias a modelos
  fuera de alcance.

## Fuera de alcance

- Gestión de usuarios normales `Account`/`User`.
- Cambios en `prisma/schema.prisma`.
- Creación o eliminación de roles Staff.
- Eliminación física de cuentas.
- Restauración automática del rol anterior.
- Cambios en dashboard, empresas, rutas, conductores u otros módulos.
