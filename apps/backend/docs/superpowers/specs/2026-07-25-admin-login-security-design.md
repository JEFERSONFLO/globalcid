# Diseño de seguridad del login administrativo

## Objetivo

Endurecer el login administrativo en cuatro frentes:

1. exigir un secreto JWT fuerte y retirar credenciales expuestas del código;
2. evitar la enumeración de cuentas mediante respuestas uniformes;
3. limitar la fuerza bruta y activar verificación por correo después de cinco fallos;
4. verificar criptográficamente el JWT antes de aceptar una sesión administrativa.

Este alcance no incluye todavía CSRF, cambios generales de autorización, cookies ni
otros endpoints administrativos.

## Restricciones acordadas

- Una cuenta se bloquea durante 15 minutos después de cinco contraseñas incorrectas.
- El código por correo solamente se solicita cuando la contraseña correcta se
  presenta durante ese bloqueo.
- El código tiene seis dígitos, dura 15 minutos y nunca se almacena en texto plano.
- Después de cinco códigos incorrectos, el código se invalida y la cuenta permanece
  bloqueada hasta que venza `lockUntil`.
- No se agregan más modelos ni campos de Prisma fuera de los cuatro ya aprobados y
  migrados.
- Solo puede existir un código de verificación activo por cuenta.
- Un login exitoso invalida las sesiones administrativas anteriores, igual que el
  comportamiento actual.

## Persistencia

`StaffAccount` utiliza los campos existentes:

- `failedLoginAttempts`: contraseñas incorrectas consecutivas;
- `lastFailedLoginAt`: fecha del último fallo;
- `lockUntil`: fin del bloqueo por fuerza bruta.

Y los campos agregados en `20260725134753_add_admin_login_verification`:

- `loginVerificationCodeHash`: hash bcrypt del código;
- `loginVerificationExpiresAt`: expiración del código;
- `loginVerificationAttempts`: códigos incorrectos;
- `loginVerificationSentAt`: fecha de envío para controlar reenvíos.

Cuando termina el bloqueo sin una verificación correcta, el siguiente intento limpia
el desafío vencido. Cuando el código es correcto, todos los campos de bloqueo y
verificación vuelven a su estado inicial.

## Flujo de credenciales

### Correo inexistente, cuenta inactiva o contraseña incorrecta

El endpoint responde siempre `401` con el mismo código y mensaje público:
`INVALID_CREDENTIALS`. Para reducir diferencias temporales, un correo inexistente se
compara contra un hash bcrypt constante. Los detalles reales se conservan únicamente
en `StaffLoginLog`.

Una contraseña incorrecta incrementa `failedLoginAttempts` de forma atómica. Cuando
el nuevo valor es exactamente cinco:

1. se genera un código criptográficamente aleatorio de seis dígitos;
2. se guarda su hash bcrypt y la expiración de 15 minutos;
3. se establece `lockUntil` por 15 minutos;
4. se envía un único correo de alerta con el código.

Intentos adicionales durante el bloqueo no generan códigos ni correos nuevos.

### Contraseña correcta sin bloqueo

Se limpian contadores o desafíos vencidos, se desactivan las sesiones anteriores,
se firma el JWT y se crea una nueva `StaffSession`.

### Contraseña correcta durante el bloqueo

Sin `verification_code`, el endpoint responde `403` con:

```json
{
  "code": "LOGIN_VERIFICATION_REQUIRED",
  "message": "Se requiere el código enviado a tu correo."
}
```

Esta respuesta solo aparece después de comprobar la contraseña, por lo que no sirve
para enumerar correos.

Con `verification_code`, el backend vuelve a verificar la contraseña y valida:

- que exista un hash activo;
- que el código no haya expirado;
- que haya menos de cinco intentos de código;
- que bcrypt confirme el código.

Un código incorrecto incrementa `loginVerificationAttempts`. El quinto error elimina
el hash y su expiración. Un código correcto limpia el bloqueo y continúa con la
creación normal de la sesión.

## Contrato HTTP

`POST /auth/login` mantiene los campos actuales y agrega uno opcional:

```json
{
  "email": "admin@example.com",
  "password": "contraseña",
  "remember_session": false,
  "verification_code": "123456"
}
```

`verification_code` debe ser exactamente seis dígitos cuando está presente.

El endpoint tendrá un límite dedicado de 10 solicitudes por minuto y por IP. Además,
los contadores persistentes por cuenta protegen frente a ataques distribuidos. Los
intentos de código quedan limitados a cinco por desafío.

## Correo

`MailService` incorporará un método específico para el código de login y una plantilla
HTML propia. El correo incluirá:

- el código de seis dígitos;
- vigencia de 15 minutos;
- IP y agente de usuario registrados;
- advertencia para contactar soporte si el administrador no reconoce el intento.

El correo no contendrá contraseñas, tokens JWT ni enlaces que completen el login.

## Sesión y guard

`AdminJwtGuard` recibirá `JwtService` mediante inyección. Su orden de validación será:

1. extraer `access_token` de la cookie;
2. ejecutar `verifyAsync()` para comprobar firma y `exp`;
3. buscar el token exacto en una `StaffSession` activa;
4. comprobar `expires_at`;
5. comprobar que la cuenta relacionada continúe con estado `Active`;
6. adjuntar la cuenta a `request.user`.

Una firma inválida, expiración, sesión revocada o cuenta inactiva responde `401` sin
exponer la causa concreta.

## Secreto JWT

- El secreto local débil se reemplazará por 64 bytes aleatorios codificados.
- El valor nuevo no se imprimirá, documentará ni almacenará fuera del `.env` ignorado.
- El arranque exigirá `JWT_SECRET` con un mínimo de 32 caracteres mediante una función
  de validación testeable.
- `JwtConfigModule` utilizará `getOrThrow`.
- Se eliminará el JWT completo que permanece comentado en
  `company.controller.ts`.
- La rotación invalidará las sesiones firmadas con el secreto anterior, comportamiento
  esperado para este cambio.

## Manejo de fallos

- Si falla el envío del correo, no se devuelve información de la cuenta al solicitante.
  La cuenta conserva el bloqueo de 15 minutos y el error se propaga al sistema de logs.
- Si el desafío vence, no puede utilizarse aunque el hash permanezca hasta el siguiente
  intento de limpieza.
- Las escrituras de contador y desafío se realizan mediante operaciones atómicas de
  Prisma para evitar perder incrementos concurrentes.
- Nunca se registra el código, su hash, una contraseña o el JWT.

## Pruebas

Se desarrollará con ciclos rojo-verde para demostrar:

- respuesta idéntica para correo inexistente, cuenta inactiva y contraseña incorrecta;
- incremento de intentos y creación del desafío exactamente en el quinto fallo;
- ausencia de reenvío durante el bloqueo;
- solicitud de código solamente después de una contraseña correcta;
- rechazo de código incorrecto, vencido o agotado;
- login y limpieza completa con código válido;
- limitador específico aplicado al endpoint;
- rechazo del guard antes de consultar Prisma cuando la firma es inválida;
- rechazo de sesión expirada, revocada o con cuenta inactiva;
- aceptación de JWT firmado y sesión activa;
- rechazo del arranque con secreto ausente o corto;
- compilación y suite completa sin regresiones.

