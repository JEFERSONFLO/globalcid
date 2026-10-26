# App Auth Session Contract Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Centralizar la autenticación HTTP de la app y hacer que restauración de sesión y logout se validen realmente contra el backend.

**Architecture:** El cliente Axios añadirá el bearer token automáticamente. El backend expondrá un endpoint protegido de comprobación de sesión y reforzará `JwtGuard` con la correspondencia JWT-sesión-cuenta. `SessionProvider` será la fuente de verdad del estado autenticado y el logout local será una operación única e idempotente.

**Tech Stack:** Expo 57, React Native, Axios, AsyncStorage, React Query, NestJS 11, Passport JWT, Prisma 7, Jest.

## Global Constraints

- No modificar `prisma/schema.prisma` ni crear migraciones.
- No instalar ni actualizar dependencias.
- No utilizar rutas absolutas en código productivo.
- No modificar recuperación de contraseña, fuerza bruta ni Google Auth en esta fase.
- No usar Git ni subagentes.

---

### Task 1: Reforzar el guard y exponer la comprobación de sesión

**Files:**
- Modify: backend `src/presentation/rest/common/guards/app/jwt.guard.ts`
- Modify: backend `src/presentation/rest/app/auth/login.controller.ts`
- Test: backend `src/app-auth-session-contract.spec.ts`

**Interfaces:**
- Consumes: `request.user` creado por Passport y bearer token.
- Produces: `GET /auth/check-session` con `{ valid: true, user: { id, email, role } }`.

- [ ] **Step 1: Escribir pruebas fallidas**

Cubrir sesión activa, sesión de otra cuenta, cuenta no activa y respuesta del controlador:

```ts
expect(await guard.canActivate(context)).toBe(true);
await expect(guard.canActivate(mismatchedContext)).rejects.toThrow(
  'La sesión no pertenece a la cuenta autenticada',
);
await expect(guard.canActivate(suspendedContext)).rejects.toThrow(
  'La cuenta no está activa',
);
expect(controller.checkSession(account)).toEqual({
  valid: true,
  user: { id: account.id, email: account.email, role: account.role },
});
```

- [ ] **Step 2: Ejecutar RED**

Run: `pnpm test -- --runInBand app-auth-session-contract.spec.ts`

Expected: FAIL porque el guard no verifica correspondencia/estado y el controlador no tiene `checkSession`.

- [ ] **Step 3: Implementar lo mínimo**

En el guard, consultar la sesión junto con la cuenta, comparar `session.account_id` con `request.user.id`, desactivar sesiones expiradas o de cuentas no activas y rechazar con `UnauthorizedException`.

En `LoginController`, añadir:

```ts
@ApiBearerAuth('access-token')
@UseGuards(JwtGuard)
@Get('check-session')
checkSession(@CurrentAccount() account: Login) {
  return {
    valid: true,
    user: {
      id: account.id,
      email: account.email,
      role: account.role,
    },
  };
}
```

El controlador mantiene `@Controller('login')`; por compatibilidad con la app se cambiará el cliente a `/login/check-session`, evitando introducir un segundo controlador con prefijo ambiguo.

- [ ] **Step 4: Ejecutar GREEN**

Run: `pnpm test -- --runInBand app-auth-session-contract.spec.ts`

Expected: PASS.

---

### Task 2: Centralizar el bearer token en Axios

**Files:**
- Modify: app `services/axiosInstance.ts`
- Modify: app `features/auth/service/authService.ts`
- Modify: app `features/user/service/UserService.ts`
- Test: app `tests/auth-http-contract.test.mjs`

**Interfaces:**
- Consumes: `getToken(): Promise<string | null>`.
- Produces: cada solicitud privada recibe `Authorization` automáticamente.

- [ ] **Step 1: Escribir prueba contractual fallida**

La prueba verificará que el cliente registre un interceptor, que los servicios no construyan bearer tokens y que logout use el segundo argumento como configuración:

```js
assert.match(axiosSource, /interceptors\.request\.use/);
assert.doesNotMatch(authServiceSource, /Authorization:\s*`Bearer/);
assert.doesNotMatch(userServiceSource, /Authorization:\s*`Bearer/);
assert.match(userServiceSource, /api\.post\("\/logout"\)/);
```

- [ ] **Step 2: Ejecutar RED**

Run: `node --test tests/auth-http-contract.test.mjs`

Expected: FAIL porque no existe interceptor y los servicios repiten el header.

- [ ] **Step 3: Implementar lo mínimo**

Registrar en `axiosInstance.ts`:

```ts
api.interceptors.request.use(async (config) => {
  if (!config.headers.Authorization) {
    const token = await getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

Eliminar `getToken`, `ensureTokenExists` y headers manuales de los servicios modificados. Usar `api.post("/logout")`, `api.post("/logout/validate-token-auth")` y `api.get("/login/check-session")`.

- [ ] **Step 4: Ejecutar GREEN**

Run: `node --test tests/auth-http-contract.test.mjs`

Expected: PASS.

---

### Task 3: Modelar correctamente el resultado de restauración

**Files:**
- Modify: app `features/auth/service/authService.ts`
- Modify: app `context/SessionProvider.tsx`
- Modify: app `app/_layout.tsx`
- Modify: app `app/index.tsx`
- Modify: app `hooks/root/useAppInitialization.ts`
- Test: app `tests/auth-session-flow-contract.test.mjs`

**Interfaces:**
- Produces: `checkSession()` devuelve estado válido; propaga errores de red; los `401` representan sesión inválida.
- `SessionProvider` expone `sessionValid`, `isLoading`, `isNetworkError`, `refetch`.

- [ ] **Step 1: Escribir prueba contractual fallida**

```js
assert.match(layoutSource, /<SessionProvider>/);
assert.doesNotMatch(layoutSource, /\{\/\*\s*<SessionProvider>/);
assert.doesNotMatch(indexSource, /isLoggedIn/);
assert.match(authServiceSource, /error\?\.response\?\.status === 401/);
```

- [ ] **Step 2: Ejecutar RED**

Run: `node --test tests/auth-session-flow-contract.test.mjs`

Expected: FAIL porque el provider está comentado y `index` confía en la existencia del token.

- [ ] **Step 3: Implementar lo mínimo**

Activar `SessionProvider`, consumir su estado desde un componente situado dentro del provider y decidir la redirección únicamente después de la validación remota. En un `401`, limpiar el estado local y reemplazar por login. En un error sin respuesta, conservar credenciales y exponer reintento.

Eliminar la comprobación duplicada de `useAppInitialization`; este hook seguirá ocupándose de fuentes, notificaciones y permisos, no de autenticación.

- [ ] **Step 4: Ejecutar GREEN**

Run: `node --test tests/auth-session-flow-contract.test.mjs`

Expected: PASS.

---

### Task 4: Hacer logout único e idempotente

**Files:**
- Modify: app `features/user/hooks/useLogout.ts`
- Modify: app `hooks/useClearUserData.ts`
- Modify: app `context/context/useProvidersReset.tsx` only if its public reset API requires adjustment
- Test: app `tests/auth-logout-contract.test.mjs`

**Interfaces:**
- Consumes: `logout()` remoto.
- Produces: limpieza local única y `router.replace("/login")`, incluso si falla el backend.

- [ ] **Step 1: Escribir prueba contractual fallida**

```js
assert.equal(count(logoutHookSource, 'AsyncStorage.clear()'), 0);
assert.equal(count(logoutHookSource, 'router.replace("/login")'), 1);
assert.doesNotMatch(logoutHookSource, /router\.push\("\/login"\)/);
assert.match(logoutHookSource, /finally/);
```

- [ ] **Step 2: Ejecutar RED**

Run: `node --test tests/auth-logout-contract.test.mjs`

Expected: FAIL por limpiezas y redirecciones repetidas.

- [ ] **Step 3: Implementar lo mínimo**

`useClearUserData` será responsable de borrar SQLite y AsyncStorage, sin navegar. `useLogout` intentará el cierre remoto, ejecutará una única limpieza en `finally`, reiniciará providers/caché y hará un único `router.replace`.

- [ ] **Step 4: Ejecutar GREEN**

Run: `node --test tests/auth-logout-contract.test.mjs`

Expected: PASS.

---

### Task 5: Verificación integral

**Files:**
- Verify only.

- [ ] **Step 1: Ejecutar pruebas Auth del backend**

Run: `pnpm test -- --runInBand app-auth-session-contract.spec.ts`

- [ ] **Step 2: Compilar backend**

Run: `pnpm run build`

- [ ] **Step 3: Ejecutar pruebas contractuales de la app**

Run: `node --test tests/auth-*.test.mjs`

- [ ] **Step 4: Comprobar TypeScript de la app**

Run: `.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false`

Si falla por la instalación incompleta ya detectada de módulos Expo, separar esos errores ambientales de los archivos modificados y no instalar dependencias sin autorización.

- [ ] **Step 5: Compilar e instalar Android**

Run: `pnpm exec expo run:android --device "ALI_NX3" --no-bundler`

Comprobar login, restauración, segundo login que invalida el primero y logout. Si Metro continúa bloqueado por `node_modules`, informar el bloqueo sin declarar validación runtime completa.
