# Diseño integral de autenticación, sesión y RBAC administrativo

## Objetivo

Dejar el módulo administrativo de autenticación, sesión, rutas privadas,
permisos y logout funcional y seguro de extremo a extremo. El backend es la
autoridad de autorización y el frontend refleja el acceso permitido sin
considerar la ocultación visual como una medida de seguridad.

## Alcance

El módulo incluye:

- Login normal y verificación OTP adaptativa existentes.
- Cookie de sesión administrativa.
- Una única sesión activa por cuenta.
- Verificación de sesión y cierre de sesión.
- Respuestas uniformes `401` y `403`.
- Carga de rol y permisos administrativos.
- Protección de endpoints, rutas, navegación y acciones.
- Limpieza de caché y estado al expirar o cerrar la sesión.

No incluye la lógica funcional interna de dashboard, usuarios, empresas,
conductores u otros módulos. En esta fase esos endpoints solo recibirán su
protección RBAC correspondiente. No se modificará el esquema Prisma.

## Fuente de verdad de permisos

La autorización administrativa utilizará exclusivamente:

- `StaffRole`
- `StaffPermission`
- `StafRolePermission`

Cada `StaffAccount` debe estar activa, tener un `StaffUser`, un `StaffRole`
activo y el permiso requerido para ejecutar una operación protegida.

No habrá excepciones por nombre de rol. El rol Super Admin tendrá acceso total
solo cuando tenga asignados todos los permisos individuales. Retirar uno de
esos permisos debe retirar el acceso inmediatamente.

Las tablas de permisos de empresas (`CompanyRole`, `CompanyPermission` y
`CompanyRolePermission`) no se utilizarán en endpoints del panel administrativo.

Las tablas heredadas `Permission` y `AdminAccess` tampoco forman parte de este
RBAC. El seed y la implementación no leerán, actualizarán ni eliminarán sus
registros.

## Normalización del catálogo Staff

El catálogo se normalizará exclusivamente sobre:

- `StaffModule`
- `StaffPermission`
- `StafRolePermission`

El seed descriptivo `prisma/seed-admin-staff-rbac-permissions.ts` será
idempotente. Para claves existentes como `view_dashboard`, realizará `upsert`
por `StaffPermission.key`: conservará el registro y sus relaciones, pero
actualizará nombre, descripción, categoría y módulo para mantener una
nomenclatura coherente.

Solo se crearán claves nuevas cuando represente una acción distinta que todavía
no exista. No se borrarán y recrearán permisos existentes, no se cambiarán sus
IDs y no se crearán duplicados semánticos con otra convención.

El rol `Administrador` existente recibirá todas las relaciones del catálogo
mediante una operación tolerante a duplicados. Los demás roles conservarán sus
asignaciones explícitas y no recibirán permisos nuevos automáticamente.

## Autenticación y contexto de solicitud

`AdminJwtGuard` realizará en cada solicitud:

1. Obtener `access_token` desde la cookie HttpOnly.
2. Verificar criptográficamente la firma y expiración JWT.
3. Buscar la sesión por el token exacto.
4. Exigir que la sesión esté activa y no haya expirado.
5. Exigir que la cuenta esté activa.
6. Exigir un usuario administrativo y un rol activo.
7. Cargar el rol y sus claves actuales de `StaffPermission`.
8. Adjuntar al request un contexto administrativo tipado con `id`, `role` y
   `permissions`.

Al consultar permisos en cada solicitud, una revocación tiene efecto inmediato
y no depende de que expire una caché del frontend.

## Autorización backend

Los endpoints administrativos protegidos declararán su permiso mediante
`@RequirePermissionAdmin("<permission_key>")`.

`AdminPermissionGuard` leerá esa metadata y:

- Permitirá la operación cuando el contexto incluya la clave requerida.
- Responderá `403 Forbidden` cuando la sesión sea válida pero falte el permiso.
- No incorporará bypass para Super Admin.
- Fallará de forma segura si un endpoint que exige autorización no tiene un
  contexto administrativo válido.

Las operaciones personales de sesión —comprobar sesión y cerrar sesión— no
requerirán un permiso funcional. El resto de endpoints administrativos deberá
tener una clave explícita y auditable.

La asignación definitiva de claves a todos los endpoints se documentará en una
matriz endpoint-permiso antes de aplicarlas. Las claves deben corresponder a
`StaffPermission.key`; no se crearán nombres paralelos en el frontend.

## Contratos HTTP

### Login

`POST /auth/login` conserva el contrato ya implementado:

- Login exitoso: establece la cookie y devuelve `{ ok: true }` con un mensaje
  estable.
- Credenciales inválidas: `401` con `INVALID_CREDENTIALS`.
- OTP requerido: `403` con `LOGIN_VERIFICATION_REQUIRED`.
- OTP inválido: `401` con `INVALID_VERIFICATION_CODE`.
- Rate limit: `429`.

### Comprobar sesión

`GET /auth/check-session` devolverá:

- `200 { ok: true }` únicamente para JWT, sesión, cuenta y rol válidos.
- `401` con un código estable para cookie ausente, inválida, expirada, sesión
  revocada, cuenta inactiva o rol inactivo.

No se devolverán detalles que permitan distinguir estados internos sensibles.

### Acceso actual

`GET /admin/my/access` devolverá:

```json
{
  "role": {
    "id": "role-id",
    "name": "Nombre del rol"
  },
  "permissions": [
    {
      "id": "permission-id",
      "key": "view_dashboard"
    }
  ]
}
```

La consulta utilizará solo las tablas `Staff*`.

### Logout

El contrato canónico será `POST /auth/logout`.

El logout será idempotente:

- Si existe una sesión, la marca inactiva.
- Si falta, expiró o ya fue revocada, continúa sin revelar esa diferencia.
- Siempre intenta eliminar únicamente `access_token`.
- Devuelve `200 { ok: true, message: "Sesión cerrada correctamente" }`.

## Cookie y defensa de sesión

La cookie:

- Se llamará `access_token`.
- Será `httpOnly: true`.
- Será `secure: true` en producción y `false` en desarrollo local.
- Usará `sameSite: "lax"`.
- Usará `path: "/"`.
- Será host-only; no utilizará `domain: ".vynacode.com"`.
- Tendrá el mismo `maxAge` que la sesión: 2 horas normalmente y 20 días con
  `remember_session`.

El login y logout compartirán una función de opciones de cookie para garantizar
que la eliminación use `secure`, `sameSite` y `path` compatibles.

CORS conservará una lista explícita de orígenes y `credentials: true`. No se
permitirá un origen comodín.

Cada login exitoso invalidará previamente todas las demás sesiones activas de
la misma cuenta y creará una sola sesión nueva.

## Frontend

### Estado de autenticación

La consulta `["auth-session"]` será la fuente de verdad del estado autenticado.
El servicio no convertirá silenciosamente errores HTTP en `null`.

- `401`: sesión no autenticada.
- Error de red o servidor: estado de error recuperable, no falsa autenticación.
- La consulta no conservará durante cinco minutos una sesión revocada como
  válida.

### Rutas privadas y públicas

- `PrivateRoute` mostrará carga únicamente mientras la consulta esté pendiente.
- Con `401`, redirigirá a `/login`.
- Un fallo de servidor mostrará un estado de error con posibilidad de reintento.
- `PublicRoute` enviará un administrador autenticado fuera del login.
- No se anidarán verificaciones de sesión redundantes por cada ruta hija.

### Permisos

La consulta `["access"]` solo se ejecutará después de confirmar la sesión.

- El menú y las rutas utilizarán `StaffPermission.key`.
- Cada ruta hija declarará sus propios permisos cuando difieran del padre.
- Un permiso ausente mostrará una pantalla de acceso denegado o redirigirá a una
  ruta permitida definida; no quedará en “Cargando permisos...”.
- `401` se tratará como pérdida de sesión.
- `403` se tratará como acceso denegado.
- Los botones de acciones sensibles también se ocultarán o deshabilitarán según
  su permiso, aunque el backend seguirá siendo la protección definitiva.

### Logout

El frontend:

1. Esperará `POST /auth/logout`.
2. Limpiará o invalidará `["auth-session"]`, `["access"]` y los datos privados
   almacenados por TanStack Query.
3. Redirigirá a `/login` con reemplazo de historial.

Los pasos 2 y 3 ocurrirán después de una respuesta satisfactoria o de un `401`
que confirme que la sesión ya no es válida. Si la llamada falla por red o por un
error `5xx`, el frontend no afirmará que la sesión se cerró: conservará la vista,
mostrará un error seguro y permitirá reintentar. Una aplicación web no puede
eliminar directamente una cookie HttpOnly cuando el servidor no responde.

El request no enviará `{ withCredentials: true }` como cuerpo; esa opción ya
pertenece a la instancia Axios.

### Respuestas no autorizadas

La instancia Axios tendrá manejo central de `401` para invalidar el estado de
autenticación sin registrar payloads, cookies, OTP ni tokens. Los `403` no
cerrarán la sesión: producirán un estado de acceso denegado.

## Errores y observabilidad

- No se registrarán tokens, contraseñas, OTP, cookies ni respuestas completas.
- Se retirarán logs de rol/permisos y mensajes de depuración del módulo.
- Los mensajes externos serán estables y no revelarán si una cuenta, sesión o
  permiso interno existe.
- Los fallos de envío de OTP se registrarán sin incluir el código.

## Pruebas y criterios de aceptación

### Backend

- JWT inválido o expirado produce `401`.
- Sesión ausente, revocada o expirada produce `401`.
- Cuenta o rol inactivo produce `401`.
- El contexto contiene únicamente identidad, rol y permisos necesarios.
- Permiso presente permite la operación.
- Permiso ausente produce `403`.
- No existe bypass por nombre de rol.
- Un login nuevo invalida la sesión anterior.
- Logout activo, repetido y sin cookie responde de forma idempotente y limpia
  la cookie.
- Las opciones de cookie son correctas en producción y desarrollo.
- La suite completa y el build de Nest pasan.

### Frontend

- Login, OTP y errores conocidos conservan su comportamiento.
- Una sesión válida permite rutas privadas.
- Un `401` redirige al login y limpia caché privada.
- Un error de red no se confunde con `401`.
- Un permiso presente permite la ruta.
- Un permiso ausente muestra acceso denegado.
- Un error cargando permisos no queda en carga infinita.
- Logout llama `/auth/logout`, espera la respuesta, limpia caché y redirige.
- No existen tokens, contraseñas ni OTP en storage o logs.
- Las pruebas del módulo, TypeScript enfocado y Vite build pasan.

## Restricciones

- No instalar dependencias.
- No modificar Prisma sin una confirmación adicional del usuario.
- Preservar cambios no relacionados presentes en ambos worktrees.
- Implementar con TDD y verificar backend y frontend después de cada bloque.
