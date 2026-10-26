# App Auth Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completar recuperación de contraseña, protección del login, Google Auth y registro inicial de usuario sin modificar Prisma ni el registro interno del conductor.

**Architecture:** Cada flujo se corregirá primero en el backend mediante servicios transaccionales y contratos no enumerables; después se alineará la app. Se reutilizan `Session`, `PasswordReset`, `LoginLog`, Passport JWT, Nest Throttler y el interceptor Axios existentes.

**Tech Stack:** NestJS 11, Prisma 7, Jest 30, Expo 57, React Native, Axios, Zod, Node test runner.

## Global Constraints

- No modificar `prisma/schema.prisma` ni crear migraciones.
- No instalar ni actualizar dependencias.
- No tocar archivos del registro interno del conductor.
- No usar Git ni subagentes.
- Escribir y ejecutar una prueba fallida antes de cada cambio productivo.

---

### Task 1: Recuperación y cambio de contraseña

**Files:**
- Modify: backend `src/infrastructure/persistence/prisma/admin/auth/recover-password.repository.ts`
- Modify: backend `src/presentation/rest/admin/auth/recover.password.controller.ts`
- Test: backend `src/app-password-recovery-security.spec.ts`
- Modify: app `features/auth/hooks/useRecoverPassword.ts`
- Modify: app `features/auth/hooks/useValidateCode.ts`
- Modify: app `features/auth/hooks/useResetPassword.ts`
- Modify: app `features/auth/components/RecoverPassword/ResetPasswordForm.tsx`
- Test: app `tests/auth-password-recovery-contract.test.mjs`

**Produces:** código criptográfico de seis caracteres, expiración real, consumo único, cambio transaccional y revocación de sesiones.

- [ ] Escribir pruebas backend que fallen con el `now` global, `Math.random`, respuesta enumerable, código reutilizable y sesiones no revocadas.
- [ ] Ejecutar `pnpm test -- --runInBand app-password-recovery-security.spec.ts` y confirmar RED.
- [ ] Implementar generación con `randomInt`, `new Date()` por operación, invalidación previa, respuestas genéricas y transacción de restablecimiento.
- [ ] Ejecutar la prueba backend y confirmar GREEN.
- [ ] Escribir y ejecutar RED para contratos de formularios y errores actuales de la app.
- [ ] Alinear validaciones y estado de errores; ejecutar GREEN.

### Task 2: Login, fuerza bruta y sesión única

**Files:**
- Modify: backend `src/presentation/rest/app/auth/login.controller.ts`
- Modify: backend `src/infrastructure/persistence/prisma/app/auth/login.repository.ts`
- Test: backend `src/app-login-security.spec.ts`

**Produces:** límite específico del endpoint, respuesta genérica y reemplazo transaccional de la sesión.

- [ ] Escribir pruebas que fallen para mensaje uniforme, `@Throttle` y `$transaction`.
- [ ] Ejecutar RED.
- [ ] Normalizar correo, usar mensaje uniforme, aplicar throttle específico y reemplazar `Promise.all` por transacción secuencial.
- [ ] Ejecutar GREEN y pruebas Auth previas.

### Task 3: Google Auth seguro

**Files:**
- Modify: backend `src/aplication/use-cases/app/auth/google.login.use-case.ts`
- Modify: backend `src/infrastructure/persistence/prisma/app/auth/google-login.repository.ts`
- Test: backend `src/app-google-auth-security.spec.ts`

**Produces:** rechazo de estados no activos, comprobación/vinculación de identidad y creación/sesión transaccional.

- [ ] Escribir pruebas RED para cuenta suspendida, identidad incompatible y sesión única.
- [ ] Implementar las comprobaciones y transacciones usando modelos existentes.
- [ ] Ejecutar GREEN.

### Task 4: Registro inicial atómico

**Files:**
- Modify: backend `src/aplication/dtos/app/auth/register.dto.ts`
- Modify: backend `src/aplication/use-cases/app/auth/register.use-case.ts`
- Modify: backend repositories de cuenta/usuario solo si se requiere aceptar cliente transaccional.
- Test: backend `src/app-user-registration-security.spec.ts`
- Modify: app `features/auth/hooks/useRegister.ts`
- Test: app `tests/auth-user-registration-contract.test.mjs`

**Produces:** confirmación de contraseña validada, correo normalizado y creación inicial atómica.

- [ ] Escribir RED para confirmación diferente, normalización y rollback.
- [ ] Implementar un validador DTO de coincidencia y una transacción para cuenta, usuario y datos iniciales.
- [ ] Mantener intactos todos los archivos bajo los flujos de registro del conductor.
- [ ] Ejecutar GREEN.

### Task 5: Verificación integral

- [ ] Ejecutar `pnpm test -- --runInBand` en backend.
- [ ] Ejecutar `pnpm run build` en backend.
- [ ] Ejecutar `node --test tests/auth-*.test.mjs` en app.
- [ ] Ejecutar TypeScript de app, separando el bloqueo previo de `node_modules`.
- [ ] Ejecutar Gradle `app:assembleDebug`, instalar APK y documentar cualquier bloqueo de Metro.
- [ ] Confirmar mediante búsqueda que `schema.prisma` y los flujos internos del conductor no fueron modificados.
