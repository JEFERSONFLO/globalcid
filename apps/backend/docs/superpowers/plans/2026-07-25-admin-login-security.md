# Admin Login Security Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Endurecer el login administrativo con secreto JWT fuerte, respuestas uniformes, bloqueo adaptativo con código por correo y validación criptográfica en el guard.

**Architecture:** El repositorio de login conserva la responsabilidad de autenticar y persistir el desafío adaptativo en `StaffAccount`; el controlador limita tráfico y traduce el token a cookie; el servicio de correo solo entrega el código; el guard valida primero la firma y después la sesión persistida. La configuración valida el secreto antes de construir la aplicación.

**Tech Stack:** NestJS 11, TypeScript 6, Prisma 7/PostgreSQL, bcryptjs, `@nestjs/jwt`, `@nestjs/throttler`, Jest.

## Global Constraints

- Bloqueo: 15 minutos después de cinco contraseñas incorrectas.
- Código: seis dígitos, hash bcrypt, vigencia de 15 minutos y máximo cinco errores.
- La solicitud de código solo se revela después de validar correctamente la contraseña.
- No se modificará de nuevo el esquema Prisma.
- No se registrarán códigos, hashes, contraseñas, JWT ni el nuevo secreto.
- Una autenticación correcta conserva la política actual de una sola sesión activa.

---

## Mapa de archivos

- `src/config/env/jwt-secret.config.ts`: validación pura de `JWT_SECRET`.
- `src/config/env/jwt-secret.config.spec.ts`: pruebas de secreto ausente, corto y válido.
- `src/app.module.ts`: conecta la validación al arranque.
- `src/infrastructure/auth/jwt-config.module.ts`: exige el secreto configurado.
- `src/aplication/dtos/admin/login.dto.ts`: acepta y valida el código opcional.
- `src/presentation/rest/admin/auth/auth.admin.controller.ts`: aplica rate limit y mantiene el contrato de cookie.
- `src/infrastructure/email/nodemailer-email.service.ts`: envía el desafío.
- `src/aplication/ports/email/email.interface.ts`: declara el nuevo método.
- `src/infrastructure/email/templates/loginverification.hbs`: contenido del correo.
- `src/infrastructure/persistence/prisma/Auth/login.admin.repository.ts`: máquina de estados de fuerza bruta y OTP.
- `src/presentation/rest/common/guards/admin/admin.guard.ts`: firma JWT, sesión y estado de cuenta.
- `src/admin-login-security.spec.ts`: regresiones unitarias del login, controlador, correo y guard.
- `src/presentation/rest/admin/company/company.controller.ts`: elimina el JWT comentado.
- `.env`: rota el secreto local sin imprimirlo.

### Task 1: Validación y rotación del secreto JWT

**Files:**
- Create: `src/config/env/jwt-secret.config.ts`
- Create: `src/config/env/jwt-secret.config.spec.ts`
- Modify: `src/app.module.ts`
- Modify: `src/infrastructure/auth/jwt-config.module.ts`
- Modify: `src/presentation/rest/admin/company/company.controller.ts`
- Modify mechanically: `.env`

**Interfaces:**
- Produces: `validateJwtEnvironment(config: Record<string, unknown>): Record<string, unknown>`.
- Consumes: `ConfigModule.forRoot({ validate })` y `ConfigService.getOrThrow<string>('JWT_SECRET')`.

- [ ] **Step 1: escribir pruebas rojas**

```ts
describe('validateJwtEnvironment', () => {
  it('rechaza JWT_SECRET ausente', () => {
    expect(() => validateJwtEnvironment({})).toThrow('JWT_SECRET');
  });

  it('rechaza JWT_SECRET menor de 32 caracteres', () => {
    expect(() => validateJwtEnvironment({ JWT_SECRET: 'corto' })).toThrow(
      'al menos 32',
    );
  });

  it('acepta y conserva un secreto fuerte', () => {
    const config = { JWT_SECRET: 'x'.repeat(64) };
    expect(validateJwtEnvironment(config)).toBe(config);
  });
});
```

- [ ] **Step 2: verificar RED**

Run: `pnpm test -- --runInBand config/env/jwt-secret.config.spec.ts`  
Expected: FAIL porque el módulo no existe.

- [ ] **Step 3: implementar validación mínima**

```ts
export function validateJwtEnvironment(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const secret = config.JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT_SECRET debe contener al menos 32 caracteres');
  }
  return config;
}
```

Conectar la función a `ConfigModule.forRoot`, cambiar JWT config a `getOrThrow`,
eliminar el JWT comentado y reemplazar mecánicamente el valor de `.env` por 64 bytes
aleatorios codificados en hexadecimal sin mostrarlo en stdout.

- [ ] **Step 4: verificar GREEN**

Run: `pnpm test -- --runInBand config/env/jwt-secret.config.spec.ts`  
Expected: PASS, 3 pruebas.

- [ ] **Step 5: verificar que el secreto no se expone**

Run: comprobación local que solo imprima longitud y nunca el valor.  
Expected: longitud mínima 64 y ausencia del token comentado.

### Task 2: Contrato HTTP, DTO y rate limit

**Files:**
- Modify: `src/aplication/dtos/admin/login.dto.ts`
- Modify: `src/presentation/rest/admin/auth/auth.admin.controller.ts`
- Test: `src/admin-login-security.spec.ts`

**Interfaces:**
- Produces: `LoginDto.verification_code?: string`.
- Produces: `@Throttle({ default: { limit: 10, ttl: 60000 } })` en `POST /auth/login`.

- [ ] **Step 1: escribir pruebas rojas**

Crear un `TestingModule` con el controlador y comprobar mediante metadata de Nest que
el método tiene límite 10/60000. Validar con `class-validator` que `"123456"` pasa y
que `"12345a"` falla.

- [ ] **Step 2: verificar RED**

Run: `pnpm test -- --runInBand admin-login-security.spec.ts`  
Expected: FAIL por ausencia de `verification_code` y metadata.

- [ ] **Step 3: implementar DTO y decorador**

```ts
@ApiProperty({ required: false, example: '123456' })
@IsOptional()
@Matches(/^\d{6}$/, { message: 'verification_code debe tener 6 dígitos' })
verification_code?: string;
```

Agregar `@Throttle({ default: { limit: 10, ttl: 60_000 } })` a `loginadmin`.

- [ ] **Step 4: verificar GREEN**

Run: `pnpm test -- --runInBand admin-login-security.spec.ts`  
Expected: PASS en pruebas de DTO y throttle.

### Task 3: Correo de verificación adaptativa

**Files:**
- Modify: `src/aplication/ports/email/email.interface.ts`
- Modify: `src/infrastructure/email/nodemailer-email.service.ts`
- Create: `src/infrastructure/email/templates/loginverification.hbs`
- Test: `src/admin-login-security.spec.ts`

**Interfaces:**
- Produces:

```ts
sendLoginVerificationCode(
  email: string,
  code: string,
  ipAddress: string,
  userAgent: string,
): Promise<void>;
```

- [ ] **Step 1: escribir prueba roja**

Instanciar `MailService` con `sendMail` simulado y afirmar destinatario, asunto,
template `./loginverification` y contexto `{ code, ipAddress, userAgent }`.

- [ ] **Step 2: verificar RED**

Run: `pnpm test -- --runInBand admin-login-security.spec.ts`  
Expected: FAIL porque el método no existe.

- [ ] **Step 3: implementar el método y plantilla**

El método llama una vez a `mailerService.sendMail`; la plantilla muestra código,
vigencia, IP, agente y advertencia, sin secretos ni enlaces.

- [ ] **Step 4: verificar GREEN**

Run: `pnpm test -- --runInBand admin-login-security.spec.ts`  
Expected: PASS en correo.

### Task 4: Respuestas uniformes y máquina de fuerza bruta/OTP

**Files:**
- Modify: `src/infrastructure/persistence/prisma/Auth/login.admin.repository.ts`
- Modify: `src/auth-logins.spec.ts`
- Test: `src/admin-login-security.spec.ts`

**Interfaces:**
- Consumes: los cuatro campos de verificación ya generados por Prisma.
- Produces: `UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Credenciales inválidas' })`.
- Produces: `ForbiddenException({ code: 'LOGIN_VERIFICATION_REQUIRED', message: 'Se requiere el código enviado a tu correo.' })`.

- [ ] **Step 1: ampliar el mock Prisma y escribir pruebas rojas de enumeración**

Agregar `staffAccount.update` al mock. Probar que correo inexistente, inactivo y
contraseña incorrecta exponen exactamente el mismo status/body y que el caso inexistente
ejecuta `bcrypt.compare` con un hash constante.

- [ ] **Step 2: verificar RED de enumeración**

Run: `pnpm test -- --runInBand auth-logins.spec.ts admin-login-security.spec.ts`  
Expected: FAIL porque hoy las excepciones y mensajes difieren.

- [ ] **Step 3: implementar respuesta uniforme y comparación constante**

Centralizar `invalidCredentials()` y un `DUMMY_PASSWORD_HASH` bcrypt válido. Registrar
el resultado real en `StaffLoginLog`, pero no incluirlo en la respuesta.

- [ ] **Step 4: verificar GREEN de enumeración**

Run: el mismo comando.  
Expected: PASS en los tres casos uniformes.

- [ ] **Step 5: escribir pruebas rojas del quinto fallo**

Probar intentos 1–4 sin correo ni desafío; en el valor retornado 5 comprobar:
`lockUntil`, hash, expiración, contador OTP 0, `loginVerificationSentAt` y un solo correo.
Probar que un intento durante bloqueo no reenvía.

- [ ] **Step 6: verificar RED del quinto fallo**

Run: el mismo comando.  
Expected: FAIL porque no existe manejo de contadores.

- [ ] **Step 7: implementar incremento y desafío**

Usar `staffAccount.update({ data: { failedLoginAttempts: { increment: 1 } } })`.
Solo cuando el valor retornado sea 5, generar el código con
`randomInt(0, 1_000_000).toString().padStart(6, '0')`, hashearlo y persistir desafío
y bloqueo antes de enviarlo.

- [ ] **Step 8: escribir y verificar pruebas rojas de contraseña correcta bloqueada**

Casos: sin código exige verificación; código vencido rechaza; código incorrecto
incrementa; quinto código incorrecto invalida; código válido limpia todos los campos
y crea sesión.

- [ ] **Step 9: implementar validación OTP mínima**

Comparar contraseña primero. Evaluar `lockUntil` y expiración. Comparar código con
bcrypt, incrementar o limpiar campos y continuar al único método privado que crea la
sesión.

- [ ] **Step 10: verificar GREEN completo del repositorio**

Run: `pnpm test -- --runInBand auth-logins.spec.ts admin-login-security.spec.ts`  
Expected: todas las pruebas PASS.

### Task 5: Guard con firma JWT y cuenta activa

**Files:**
- Modify: `src/presentation/rest/common/guards/admin/admin.guard.ts`
- Test: `src/admin-login-security.spec.ts`

**Interfaces:**
- Consumes: `JwtService.verifyAsync(token)`.
- Produces: `request.user = { id }` solo tras firma, sesión, expiración y estado `Active`.

- [ ] **Step 1: escribir pruebas rojas**

Probar que una firma inválida lanza 401 y no consulta Prisma; token firmado sin sesión,
sesión vencida y cuenta inactiva lanzan 401; firma y sesión válidas retornan `true`.

- [ ] **Step 2: verificar RED**

Run: `pnpm test -- --runInBand admin-login-security.spec.ts`  
Expected: FAIL porque el guard no usa `verifyAsync` ni estado.

- [ ] **Step 3: implementar guard**

Inyectar `JwtService`, envolver `verifyAsync` en respuesta 401 uniforme, seleccionar
`account.status`, conservar desactivación de sesión vencida y adjuntar el usuario.

- [ ] **Step 4: verificar GREEN**

Run: `pnpm test -- --runInBand admin-login-security.spec.ts`  
Expected: todas las pruebas del guard PASS.

### Task 6: Verificación integral

**Files:**
- Verify: todos los anteriores.

- [ ] **Step 1: regenerar Prisma Client**

Run: `pnpm exec prisma generate`  
Expected: exit 0.

- [ ] **Step 2: ejecutar pruebas enfocadas**

Run: `pnpm test -- --runInBand auth-logins.spec.ts admin-login-security.spec.ts config/env/jwt-secret.config.spec.ts`  
Expected: 0 suites fallidas.

- [ ] **Step 3: ejecutar suite completa**

Run: `pnpm test -- --runInBand`  
Expected: 0 suites fallidas.

- [ ] **Step 4: compilar**

Run: `pnpm run build`  
Expected: exit 0, sin errores TypeScript.

- [ ] **Step 5: validar Prisma y migraciones**

Run: `pnpm exec prisma validate`  
Run: `pnpm exec prisma migrate status`  
Expected: esquema válido y base actualizada.

- [ ] **Step 6: auditoría de secretos**

Buscar el JWT comentado, el secreto débil conocido y posibles logs de código/token,
sin imprimir el nuevo secreto.  
Expected: ninguna coincidencia sensible.

- [ ] **Step 7: revisar el diff final**

Confirmar requisito por requisito contra
`docs/superpowers/specs/2026-07-25-admin-login-security-design.md` y documentar cualquier
limitación real; no declarar éxito con evidencia parcial.

