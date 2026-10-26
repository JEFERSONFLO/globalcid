# Contrato de autenticación y sesión de la app

## Objetivo

Corregir el contrato de autenticación entre la app móvil y el backend para que la restauración de sesión, las peticiones autenticadas y el logout funcionen de forma consistente y segura.

Esta fase no modifica recuperación de contraseña, fuerza bruta, Google Auth, el esquema Prisma ni la navegación funcional ajena al control de acceso.

## Decisiones

- Se conserva el modelo existente de JWT respaldado por una sesión persistida en la tabla `Session`.
- Solo puede existir una sesión activa por cuenta.
- La presencia de un token local no implica una sesión válida.
- El backend es la fuente de verdad sobre firma, expiración, revocación y estado de la cuenta.
- No se instalarán dependencias nuevas.
- No se utilizarán rutas absolutas ni código dependiente de Windows.

## Cliente HTTP centralizado

`services/axiosInstance.ts` será el único punto encargado de adjuntar el token.

Un interceptor de solicitud:

1. Obtendrá `userToken` desde el almacenamiento local.
2. Añadirá `Authorization: Bearer <token>` cuando exista.
3. Respetará un header `Authorization` establecido explícitamente.
4. Permitirá ejecutar login, registro y recuperación sin token.

De esta forma, los servicios no volverán a leer el token ni construir manualmente el header de autorización.

No se implementará una redirección global dentro del interceptor de respuesta. La expiración de la sesión será gestionada por el proveedor de sesión para evitar múltiples alertas, limpiezas y redirecciones simultáneas.

## Contrato del backend

### `GET /auth/check-session`

El endpoint estará protegido por `JwtGuard`. El guard deberá comprobar:

- Firma y expiración del JWT mediante Passport.
- Existencia del bearer token.
- Existencia de una sesión activa con ese token.
- Expiración registrada de la sesión.
- Correspondencia entre `session.account_id` y la identidad autenticada.
- Existencia de la cuenta y estado `Active`.

Una sesión válida devolverá:

```json
{
  "valid": true,
  "user": {
    "id": "account-id",
    "email": "user@example.com",
    "role": "User"
  }
}
```

Una sesión inválida, expirada, revocada o perteneciente a una cuenta no activa devolverá HTTP `401`. Cuando corresponda, el backend desactivará la sesión inválida.

### `POST /logout`

El endpoint seguirá protegido por `JwtGuard` y desactivará la sesión asociada al token autenticado.

El backend no dependerá de datos enviados en el cuerpo para identificar la sesión. La identidad procederá del JWT validado y el token del header `Authorization`.

## Restauración de sesión en la app

Al arrancar:

1. La app comprobará si existe un token local.
2. Si no existe, mostrará el flujo público.
3. Si existe, consultará `GET /auth/check-session`.
4. Solo una respuesta `{ valid: true }` permitirá entrar al flujo privado.
5. Una respuesta `401`, token revocado, cuenta suspendida o error de autenticación limpiará los datos locales y llevará al login.
6. Un error temporal de red no se presentará como sesión expirada ni destruirá inmediatamente las credenciales. Se mostrará un estado recuperable para evitar cerrar sesiones válidas por falta de conexión.

`SessionProvider` volverá a estar conectado en el layout raíz y será el propietario de la validación de sesión. La pantalla índice no decidirá el acceso únicamente mediante la existencia del token.

## Logout local

El logout tendrá una única secuencia:

1. Intentar `POST /logout`.
2. Aunque el backend responda que la sesión ya no existe o no esté disponible, continuar con la limpieza local.
3. Limpiar una sola vez AsyncStorage, usuario SQLite, caché de React Query y providers con estado del usuario.
4. Navegar una sola vez mediante `router.replace("/login")`.
5. Mostrar éxito cuando finalice la limpieza local; un fallo remoto no dejará al usuario dentro de la app.

La limpieza será idempotente para que dos eventos concurrentes de expiración/logout no produzcan errores ni navegación duplicada.

## Límites y errores

- Los errores `401` representan autenticación inválida.
- Los fallos sin respuesta HTTP representan conectividad y no revocación.
- El guard no confiará únicamente en el contenido firmado del JWT; también validará sesión y cuenta.
- Los servicios dejarán de capturar errores cuando eso convierta un fallo en `undefined` y oculte el resultado al flujo de sesión.

## Pruebas

Backend:

- Acepta JWT válido con sesión activa y cuenta activa.
- Rechaza sesión inexistente, inactiva o expirada.
- Rechaza una sesión que no pertenece al `account.id` del JWT.
- Rechaza y revoca sesiones de cuentas suspendidas o eliminadas.
- `GET /auth/check-session` devuelve el contrato esperado.
- Logout desactiva únicamente la sesión autenticada.

App:

- El interceptor añade el bearer token automáticamente.
- No añade `Authorization` cuando no existe token.
- Respeta un header explícito.
- `checkSession` distingue autenticación inválida de error de red.
- Logout llama al backend con el header automático y limpia localmente una sola vez.
- La restauración no concede acceso solo por encontrar un token local.

## Criterios de aceptación

- Ningún servicio Auth/User construye manualmente el bearer token.
- Login, registro y recuperación siguen funcionando sin sesión previa.
- Una sesión revocada no permite entrar a las rutas privadas.
- Un segundo login invalida la sesión anterior cuando esta se vuelva a validar.
- Logout invalida la sesión remota y elimina el estado local.
- La falta temporal de red no se confunde con una revocación.
- No se modifica `schema.prisma`.
