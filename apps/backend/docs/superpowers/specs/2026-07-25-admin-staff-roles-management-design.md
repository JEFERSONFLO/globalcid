# Diseño del módulo de Roles y Permisos Staff

**Fecha:** 2026-07-25  
**Estado:** Aprobado para planificación  
**Alcance:** Backend NestJS y panel administrativo React  

## Objetivo

Implementar un módulo independiente para gestionar los roles administrativos
Staff y sus permisos. El módulo permitirá consultar, crear, editar, activar y
desactivar roles personalizados, reemplazar sus permisos y transferir de forma
segura el único rol maestro `Administrador`.

La implementación reutilizará exclusivamente los modelos existentes
`StaffRole`, `StaffPermission`, `StaffModule`, `StafRolePermission`,
`StaffUser`, `StaffAccount` y `AdminSession`. No se modificará
`prisma/schema.prisma`.

## Límites

### Incluido

- Gestión integral de roles Staff personalizados.
- Consulta del catálogo Staff de permisos agrupado por módulo.
- Protección de los roles técnicos `Administrador` y `Suspendido`.
- Autorización granular para todas las operaciones.
- Revocación de sesiones cuando cambien permisos o roles críticos.
- Transferencia segura del único rol maestro.
- Reemplazo de la pantalla frontend simulada por una implementación real.
- Integración con navegación y rutas privadas del panel.
- Retiro de rutas Staff heredadas que dupliquen la nueva API.

### Excluido

- Roles y permisos de empresas.
- Usuarios normales.
- Cambios al esquema Prisma.
- Creación o edición manual del catálogo de permisos desde la interfaz.
- Eliminación física de roles.
- Refactorizaciones de otros módulos no necesarias para esta funcionalidad.

## Arquitectura

### Backend

Se creará `AdminStaffRolesModule` bajo el contexto administrativo, con:

- controller exclusivo;
- DTO de entrada y contratos de respuesta;
- caso de uso propio;
- interfaz de repositorio;
- implementación Prisma;
- pruebas unitarias, de metadata y de integración de fronteras.

La ruta base será `/admin/staff-roles`. El módulo de Administradores continuará
asignando roles a cuentas, mientras que el nuevo módulo será la única fuente de
verdad para crear y administrar roles.

Las operaciones Staff equivalentes del controller heredado dejarán de
publicarse para impedir rutas duplicadas y evitar el uso accidental de
`Permission` o `AdminAccess`.

### Frontend

La pantalla simulada `features/roles/pages/RolesPage.tsx` será sustituida por
una implementación conectada al backend. El módulo tendrá:

- contratos TypeScript y validadores de respuesta;
- servicio Axios;
- hooks de TanStack Query;
- página principal;
- tabla y filtros;
- formularios y diálogos separados;
- pruebas de contrato y comportamiento.

El módulo Staff permanecerá separado de `CompanyRolesPage`.

## Modelo de autorización

Se añadirán al catálogo Staff los siguientes permisos:

| Permiso | Capacidad |
|---|---|
| `view_roles` | Consultar listado, detalle y catálogo de permisos |
| `create_roles` | Crear roles personalizados |
| `update_roles` | Editar nombre y descripción |
| `manage_role_permissions` | Reemplazar permisos de roles personalizados |
| `toggle_roles` | Activar y desactivar roles personalizados |
| `transfer_master_role` | Iniciar y confirmar la transferencia maestra |

El seed Staff asignará todos estos permisos al rol `Administrador`. Los roles
personalizados podrán recibir cualquiera de ellos excepto que
`transfer_master_role` no será suficiente por sí solo: el backend exigirá
además que el actor tenga el rol exacto `Administrador`.

No existirá bypass por nombre para el resto de permisos. Incluso el
Administrador dependerá de los permisos Staff asignados, conservando el modelo
RBAC ya establecido.

## Roles protegidos

### Administrador

- Es el único rol maestro.
- Solo puede estar asignado a una cuenta Staff.
- Conserva todo el catálogo de permisos.
- No puede crearse otro rol con el mismo nombre.
- No puede renombrarse, desactivarse ni eliminarse.
- Sus permisos no pueden modificarse desde las operaciones ordinarias.
- Su asignación solo cambia mediante la transferencia maestra.

### Suspendido

- Es un rol técnico para cuentas suspendidas o eliminadas lógicamente.
- Permanece activo para soportar la relación técnica.
- Siempre tiene cero permisos.
- No puede renombrarse, desactivarse ni eliminarse.
- No puede asignársele ningún permiso.
- No aparece como opción ordinaria de asignación.

Los nombres reservados se normalizarán antes de validar para rechazar variantes
por mayúsculas, espacios o diferencias visuales simples.

## Ciclo de vida de roles personalizados

### Consulta

El listado soportará:

- búsqueda por nombre o descripción;
- filtro por estado activo/inactivo;
- paginación de servidor;
- orden estable;
- cantidad de permisos;
- cantidad de usuarios asignados;
- fecha de última actualización.

El detalle incluirá la información del rol y sus permisos agrupados por
`StaffModule`.

### Creación

Un rol personalizado se creará con:

- nombre único;
- descripción opcional;
- estado activo;
- conjunto inicial de permisos válido, que puede estar vacío.

El rol y sus permisos se guardarán en una transacción.

### Edición

El nombre y la descripción podrán cambiar aunque el rol tenga usuarios. Los
nombres protegidos o duplicados serán rechazados.

### Permisos

El cliente enviará el conjunto final de identificadores de permisos. El backend
validará inexistentes y duplicados antes de reemplazar atómicamente todas las
relaciones del rol.

Cuando un rol con usuarios cambie de permisos, se revocarán dentro de la misma
operación todas las sesiones administrativas activas de las cuentas afectadas.
Estas cuentas deberán iniciar sesión nuevamente.

### Activación y desactivación

- Solo aplica a roles personalizados.
- Un rol no puede desactivarse mientras tenga al menos un `StaffUser` asignado.
- Un rol inactivo no puede asignarse a una cuenta.
- La activación y desactivación usarán una actualización condicional para
  impedir carreras entre la comprobación y la escritura.
- No habrá eliminación física.

Como defensa adicional, autenticación y guard rechazarán cualquier cuenta cuyo
rol esté inactivo. Si una inconsistencia externa vincula una cuenta con un rol
inactivo, no podrá iniciar sesión ni continuar usando una sesión anterior.

## Transferencia del rol maestro

### Precondiciones

- El actor debe ser la cuenta que actualmente tiene `Administrador`.
- Debe poseer `transfer_master_role`.
- La cuenta destino debe ser Staff, estar activa y tener relaciones completas.
- El destino debe ser distinto del actor.
- El rol de reemplazo del actor debe ser personalizado y estar activo.
- El rol de reemplazo no puede ser `Administrador` ni `Suspendido`.

### Solicitud

`POST /admin/staff-roles/master-transfer/request` recibirá:

- identificador de la cuenta destino;
- identificador del rol de reemplazo para el actor;
- contraseña actual del actor.

Tras validar la contraseña y las precondiciones, el backend generará un OTP de
seis dígitos, almacenará únicamente su hash con expiración y enviará el código
al correo del Administrador actual.

Para no cambiar Prisma, se reutilizarán de forma controlada los campos OTP
existentes de `StaffAccount`. Solo habrá un desafío de seguridad activo por
cuenta y una nueva solicitud invalidará cualquier OTP anterior.

La respuesta devolverá un identificador opaco del desafío y nunca devolverá el
correo, la contraseña ni el código.

### Confirmación

`POST /admin/staff-roles/master-transfer/confirm` recibirá:

- identificador opaco del desafío;
- OTP de seis dígitos.

La interfaz de confirmación no conservará ni mostrará el correo o la
contraseña. El OTP tendrá expiración, contador de intentos, límite de reenvío y
protección contra fuerza bruta.

Después de validar el OTP, una única transacción:

1. volverá a comprobar todas las precondiciones;
2. asignará `Administrador` al usuario destino;
3. asignará el rol personalizado elegido al Administrador anterior;
4. invalidará el desafío;
5. revocará todas las sesiones de ambas cuentas.

La respuesta no emitirá un token nuevo. Ambos usuarios deberán iniciar sesión.
La actualización se condicionará para que nunca terminen existiendo dos
usuarios con el rol maestro, incluso ante solicitudes concurrentes.

## API

| Método | Ruta | Permiso |
|---|---|---|
| `GET` | `/admin/staff-roles` | `view_roles` |
| `GET` | `/admin/staff-roles/permissions/catalog` | `view_roles` |
| `GET` | `/admin/staff-roles/master-transfer/candidates` | `transfer_master_role` y rol maestro |
| `GET` | `/admin/staff-roles/:id` | `view_roles` |
| `POST` | `/admin/staff-roles` | `create_roles` |
| `PATCH` | `/admin/staff-roles/:id` | `update_roles` |
| `PUT` | `/admin/staff-roles/:id/permissions` | `manage_role_permissions` |
| `POST` | `/admin/staff-roles/:id/activate` | `toggle_roles` |
| `POST` | `/admin/staff-roles/:id/deactivate` | `toggle_roles` |
| `POST` | `/admin/staff-roles/master-transfer/request` | `transfer_master_role` y rol maestro |
| `POST` | `/admin/staff-roles/master-transfer/confirm` | desafío válido y rol maestro |

Las rutas literales se declararán antes de `:id`.

## Contratos de error

La API utilizará códigos estables para:

- rol no encontrado;
- nombre duplicado;
- nombre reservado;
- rol protegido;
- rol con usuarios asignados;
- rol ya activo o inactivo;
- permiso inexistente o repetido;
- rol inactivo no asignable;
- usuario destino inválido;
- conflicto de unicidad del Administrador;
- contraseña incorrecta;
- desafío inexistente o reemplazado;
- OTP inválido, vencido o bloqueado;
- sesión inválida;
- permiso insuficiente.

Los errores de base de datos esperables, incluidas restricciones únicas y
actualizaciones concurrentes, se traducirán a estos contratos sin exponer
detalles internos.

## Interfaz de usuario

### Página principal

La página utilizará los componentes y patrones actuales:

- `HeaderSection` con título, descripción y acción “Crear rol”;
- tarjetas de resumen para roles activos, inactivos, personalizados y usuarios
  asignados;
- `FilterPanel` con búsqueda y filtro de estado;
- `DataTable` con paginación del servidor;
- estados claros de carga, error, vacío y reintento;
- `SnackbarUI` para resultados.

Columnas:

- nombre;
- descripción;
- estado;
- cantidad de permisos;
- usuarios asignados;
- última actualización;
- acciones autorizadas.

Los roles protegidos mostrarán un indicador visual y ocultarán acciones
prohibidas. En pantallas pequeñas los filtros se apilarán y las acciones se
agruparán sin romper la tabla.

### Formularios y diálogos

- **Crear rol:** nombre, descripción y permisos iniciales agrupados por módulo.
- **Editar rol:** nombre y descripción.
- **Gestionar permisos:** búsqueda, módulos desplegables, selección individual y
  por módulo, contador de cambios y advertencia de cierre de sesiones.
- **Cambiar estado:** confirmación y bloqueo visible cuando existan usuarios.
- **Transferir Administración:** asistente de solicitud y confirmación OTP.

Los inputs mostrarán errores junto al campo correspondiente. Las acciones
dependerán de los permisos actuales obtenidos desde `useAccess`; la interfaz no
se considerará una barrera de seguridad y el backend repetirá todas las
comprobaciones.

## Datos y caché del frontend

Las claves de TanStack Query tendrán un prefijo exclusivo para Staff Roles.
Después de cada mutación se invalidarán únicamente:

- listado de roles;
- detalle del rol afectado;
- catálogo o candidatos cuando corresponda;
- listado de Administradores Staff si cambian asignaciones;
- `access`, perfil y sesión privada después de una transferencia.

No se utilizarán actualizaciones optimistas para permisos, estado o
transferencia. Los formularios limpiarán datos sensibles y estado de mutaciones
al cerrarse o completarse.

## Pruebas y verificación

### Backend

- catálogo y seed de los seis permisos nuevos;
- metadata de autorización de cada endpoint;
- listado, filtros, paginación y detalle;
- creación y nombres únicos/protegidos;
- edición de roles;
- reemplazo atómico de permisos;
- revocación de sesiones afectadas;
- protección completa de `Administrador` y `Suspendido`;
- bloqueo de desactivación con usuarios;
- rechazo de roles inactivos en login y guard;
- solicitud, expiración, intentos y confirmación de OTP;
- transferencia exitosa y escenarios concurrentes;
- unicidad efectiva del usuario maestro;
- retiro de rutas heredadas duplicadas;
- regresiones de autenticación y Administradores Staff;
- suite completa y compilación NestJS.

### Frontend

- validación de contratos;
- filtros y paginación;
- visibilidad de acciones por permiso;
- estados de carga, error y vacío;
- validación de formularios;
- selección de permisos por módulo;
- advertencias y bloqueo por usuarios asignados;
- flujo de transferencia en dos pasos;
- ausencia de correo y contraseña en el paso OTP;
- limpieza de datos sensibles y estado de mutaciones;
- TypeScript enfocado y build Vite.

## Criterios de aceptación

El módulo se considerará terminado cuando:

1. la pantalla no contenga datos simulados;
2. todas las operaciones usen exclusivamente los modelos Staff;
3. solo exista una cuenta con `Administrador`;
4. los roles protegidos no puedan alterarse mediante rutas ordinarias;
5. ningún rol con usuarios pueda desactivarse;
6. los cambios de permisos revoquen las sesiones afectadas;
7. los roles inactivos no autentiquen ni autoricen;
8. la transferencia requiera contraseña, OTP y cierre de todas las sesiones;
9. frontend y backend apliquen los permisos granulares acordados;
10. las pruebas enfocadas, regresiones y compilaciones pasen;
11. no se haya modificado `prisma/schema.prisma`;
12. el módulo conserve el diseño visual establecido del panel.

## Restricciones de ejecución

- La implementación se realizará sin subagentes.
- No se instalarán dependencias automáticamente.
- No se modificará `prisma/schema.prisma`.
- Se preservarán todos los cambios preexistentes de ambos workspaces.
