# Seguridad Staff: sesiones y auditoría

## Objetivo

Añadir al panel Staff la consulta y revocación de sesiones activas, junto con un historial consultable de acciones sensibles. El alcance se limita al backend Staff, su RBAC existente y el frontend `reservas-admin-panel`.

No se modifica App móvil, Company/PanelBus, recuperación de contraseña existente, roles actuales, ni tablas ajenas a Staff.

## Datos

Se añadirá el modelo `StaffAuditLog`:

| Campo | Tipo | Uso |
| --- | --- | --- |
| `id` | UUID | Identificador del evento. |
| `actor_account_id` | UUID nullable | Staff que ejecutó la acción. Es nullable para acciones públicas, como recovery. |
| `target_account_id` | UUID nullable | Staff afectado. |
| `action` | `StaffAuditAction` | Tipo seguro y enumerable de acción. |
| `metadata` | JSON nullable | IDs y contexto no sensible; nunca tokens, contraseñas ni códigos. |
| `ip_address` | string nullable | IP del request. |
| `user_agent` | string nullable | User-agent del request. |
| `created_at` | DateTime | Fecha inmutable del evento. |

Relaciones nuevas y aisladas:

```text
StaffAccount 1 -- n StaffAuditLog (actor_account_id)
StaffAccount 1 -- n StaffAuditLog (target_account_id)
```

`StaffSession` y `StaffLoginLog` no cambian. La vista de sesiones los consulta en conjunto; `StaffAuditLog` solo registra operaciones administrativas que no podían reconstruirse desde los logs de acceso.

Índices: `actor_account_id + created_at`, `target_account_id + created_at` y `action + created_at`.

## Acciones auditadas

- Revocar una sesión o todas las sesiones de un Staff.
- Crear, editar, suspender, reactivar y eliminar Staff.
- Cambiar rol Staff o permisos de rol.
- Iniciar y confirmar transferencia del rol master.
- Solicitar, validar y completar recuperación de contraseña Staff.
- Login Staff: continuará en `StaffLoginLog`; el panel lo expone junto a la auditoría sin duplicar secretos.

## Autorización

Se extiende el catálogo RBAC ya existente con el módulo `staff_security` y estas claves:

- `view_staff_sessions`
- `manage_staff_sessions`
- `view_staff_audit`

El seed existente asignará las nuevas claves al rol Administrador. Roles personalizados las reciben únicamente cuando se les asignen desde el catálogo vigente.

## API Staff

Base: `admin/staff-security`.

- `GET /sessions`: sesiones activas, paginadas, con filtros por cuenta, búsqueda y fecha.
- `DELETE /sessions/:sessionId`: revoca una sesión concreta; no devuelve token ni session token.
- `POST /accounts/:accountId/revoke-sessions`: revoca todas las sesiones activas de la cuenta objetivo.
- `GET /audit-logs`: auditoría paginada con filtros por actor, objetivo, acción y rango de fechas.

Los endpoints usan `AdminAuthorized` con los permisos definidos. El repositorio valida que la sesión y la cuenta objetivo existan; los intentos inválidos devuelven errores de dominio sin filtrar datos de otras cuentas.

Si una revocación afecta la sesión del actor, la respuesta lo identifica para que el controlador limpie su cookie de sesión y el frontend cierre su caché privada.

## Frontend Staff

Se agregan dos rutas de configuración:

- `/settings/staff-sessions`, visible con `view_staff_sessions`.
- `/settings/staff-audit`, visible con `view_staff_audit`.

La pantalla de sesiones muestra Staff, dispositivo, navegador, IP, fecha de inicio, expiración y estado. Las acciones de cierre requieren confirmación y se habilitan con `manage_staff_sessions`.

La auditoría muestra actor, objetivo, acción y fecha, con filtros; el metadata se presenta solo mediante etiquetas seguras definidas por acción.

## Errores y seguridad

- No se exponen `session_token`, token FCM, contraseñas, códigos de recovery ni metadata sin sanear.
- Las consultas se paginan y ordenan por fecha descendente.
- Las mutaciones se ejecutan en transacción junto con su `StaffAuditLog`.
- La revocación y auditoría se cubren con pruebas de autorización, aislamiento de datos y no filtración de secretos.

## Verificación

- Pruebas backend de repositorio/controlador: permisos, paginación, revocación individual/global, registro de auditoría y protección de secretos.
- Pruebas frontend de contratos: URLs, payloads, permisos y mapeo seguro de filas.
- Build de backend y panel Staff.
- Backups únicos creados antes de modificar o retirar archivos preexistentes.
