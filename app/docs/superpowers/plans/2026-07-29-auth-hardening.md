# Auth Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corregir carencias técnicas comprobadas de Auth sin cambiar endpoints, rutas, reglas de negocio ni contratos consumidos por otros módulos.

**Architecture:** La estructura pública actual permanece. Se añaden únicamente helpers puros y locales a Auth para errores y datos del dispositivo; los hooks existentes conservan sus responsabilidades y destinos de navegación. `SessionProvider` continúa como autoridad única de sesión.

**Tech Stack:** Expo 57, React Native 0.86, React 19, TypeScript 6, Axios, Expo SecureStore, Expo Auth Session, Node Test Runner.

## Global Constraints

- No cambiar endpoints ni payloads aceptados por el backend.
- No cambiar `/initialscreen`, `/register/driver-account/registerAccountDriver`, `/validate-code`, `/reset-password` ni `/login`.
- No modificar lógica de reservas, viajes, pagos, chat, ubicación u otros dominios.
- No utilizar Git ni subagentes.
- Cada corrección de comportamiento debe demostrar rojo antes de editar producción y verde después.
- No registrar credenciales, JWT, OTP ni tokens de Google en consola.
- Validar en el dispositivo físico ALI-NX3 mediante ADB al finalizar.

---

### Task 1: Mensajes de error Auth estables

**Files:**
- Create: `features/auth/utils/authError.ts`
- Modify: `features/auth/service/authService.ts`
- Modify: `features/auth/service/authGoogle.service.ts`
- Test: `tests/auth-error-contract.test.mjs`

**Interfaces:**
- Produces: `getAuthErrorMessage(error: unknown, fallback: string): string`
- Consumes: errores Axios o valores desconocidos.

- [ ] **Step 1: Escribir pruebas rojas del helper real**

Crear pruebas que importen `authError.ts` mediante Node TypeScript stripping y comprueben:

```js
assert.equal(
  getAuthErrorMessage({ response: { data: { message: "Credenciales inválidas" } } }, "No se pudo iniciar sesión"),
  "Credenciales inválidas",
);
assert.equal(getAuthErrorMessage({ request: {} }, "No se pudo iniciar sesión"), "No se pudo conectar con el servidor");
assert.equal(getAuthErrorMessage({}, "No se pudo iniciar sesión"), "No se pudo iniciar sesión");
assert.equal(getAuthErrorMessage({ response: { data: { message: "   " } } }, "No se pudo iniciar sesión"), "No se pudo iniciar sesión");
```

Las mutaciones que estas pruebas deben detectar son: aceptar un mensaje vacío, ocultar un mensaje válido del backend o clasificar un fallo de red como error genérico.

- [ ] **Step 2: Ejecutar rojo**

Run:

```powershell
node --experimental-strip-types --test tests/auth-error-contract.test.mjs
```

Expected: FAIL porque `features/auth/utils/authError.ts` no existe.

- [ ] **Step 3: Implementar el helper mínimo**

Implementar una función pura que:

- Devuelva `response.data.message` solamente si es string no vacío.
- Devuelva `No se pudo conectar con el servidor` cuando exista `request` pero no `response`.
- Devuelva el fallback específico en cualquier otro caso.

Usarla en `login`, `regiter`, `recoverPassword`, `validateRecoverPassword`, `resetPassword` y Google Login con fallbacks específicos.

- [ ] **Step 4: Ejecutar verde y regresión Auth**

```powershell
node --experimental-strip-types --test tests/auth-error-contract.test.mjs
node --test tests/auth-*.test.mjs
```

Expected: todas pasan.

---

### Task 2: Payload correcto de información del dispositivo

**Files:**
- Create: `features/auth/utils/deviceInfo.ts`
- Modify: `features/auth/hooks/useLogin.ts`
- Modify: `features/auth/hooks/useLogindriver.ts`
- Test: `tests/auth-device-info.test.mjs`

**Interfaces:**
- Produces: `buildAuthDeviceInfo(input: AuthDeviceInput): AuthDeviceInfo`
- Conserva las propiedades: `deviceBrand`, `deviceModel`, `deviceOs`, `browserName`, `browserVersion`.

- [ ] **Step 1: Escribir prueba roja**

La prueba real debe verificar:

```js
assert.deepEqual(
  buildAuthDeviceInfo({
    brand: null,
    modelName: null,
    osName: "android",
    osVersion: null,
  }),
  {
    deviceBrand: "Desconocido",
    deviceModel: "Desconocido",
    deviceOs: "android",
    browserName: "Desconocido",
    browserVersion: "Desconocido",
  },
);
```

También debe comprobar que ningún valor contiene `}`.

- [ ] **Step 2: Ejecutar rojo**

```powershell
node --experimental-strip-types --test tests/auth-device-info.test.mjs
```

Expected: FAIL porque el helper no existe.

- [ ] **Step 3: Implementar y usar el helper**

Crear un helper puro sin imports de React Native. Los dos hooks le pasarán los valores de Expo Device y Platform. Mantener sin cambios el endpoint de registro del dispositivo y las rutas finales.

- [ ] **Step 4: Ejecutar verde**

```powershell
node --experimental-strip-types --test tests/auth-device-info.test.mjs
node --test tests/auth-*.test.mjs
```

Expected: todas pasan.

---

### Task 3: Logout local con mensaje honesto

**Files:**
- Create: `features/auth/utils/logoutFeedback.ts`
- Modify: `features/user/hooks/useLogout.ts`
- Test: `tests/auth-logout-feedback.test.mjs`
- Test: `tests/auth-logout-contract.test.mjs`

**Interfaces:**
- Produces: `getLogoutFeedback(serverClosed: boolean): { type: "success" | "info"; text1: string; text2?: string }`
- El hook conserva `postLogout`, `loading` y `errorMessage`.

- [ ] **Step 1: Escribir pruebas rojas**

Probar comportamiento real del helper:

```js
assert.deepEqual(getLogoutFeedback(true), {
  type: "success",
  text1: "Sesión cerrada correctamente",
});
assert.deepEqual(getLogoutFeedback(false), {
  type: "info",
  text1: "Sesión cerrada en este dispositivo",
  text2: "No se pudo confirmar el cierre con el servidor.",
});
```

Extender el contrato para exigir una sola limpieza, una sola navegación y feedback condicionado al resultado del servidor.

- [ ] **Step 2: Ejecutar rojo**

```powershell
node --experimental-strip-types --test tests/auth-logout-feedback.test.mjs tests/auth-logout-contract.test.mjs
```

Expected: FAIL porque el helper no existe y el toast actual siempre afirma éxito.

- [ ] **Step 3: Implementar el cambio mínimo**

En `postLogout`, iniciar `serverClosed = false`, marcarlo `true` solo después de `await logout()`, conservar la limpieza en `finally` y construir el toast con `getLogoutFeedback(serverClosed)`.

No cambiar `router.replace("/login")`, `queryClient.clear()`, `resetProviders()` ni `clearUserData()`.

- [ ] **Step 4: Ejecutar verde**

```powershell
node --experimental-strip-types --test tests/auth-logout-feedback.test.mjs tests/auth-logout-contract.test.mjs
node --test tests/auth-*.test.mjs
```

Expected: todas pasan.

---

### Task 4: Google Auth procesa una respuesta una sola vez

**Files:**
- Create: `features/auth/utils/googleTokenGate.ts`
- Modify: `features/auth/hooks/useGoogleAuthFlow.ts`
- Modify: `features/auth/hooks/useGoogleLogin.ts`
- Test: `tests/auth-google-token-gate.test.mjs`

**Interfaces:**
- Produces: `getProcessableGoogleToken(idToken: string | null, lastProcessedToken: string | null): string | null`
- Conserva la interfaz de `useGoogleAuthFlow`: `loading`, `error`, `promptAsync`, `request`.
- Conserva `useGoogleIdToken`: `idToken`, `error`, `request`, `promptAsync`.

- [ ] **Step 1: Escribir prueba roja de comportamiento**

Probar el helper real con literales:

```js
assert.equal(getProcessableGoogleToken(null, null), null);
assert.equal(getProcessableGoogleToken("", null), null);
assert.equal(getProcessableGoogleToken("token-a", "token-a"), null);
assert.equal(getProcessableGoogleToken("token-b", "token-a"), "token-b");
```

Estas pruebas detectan las mutaciones que permitirían reprocesar el mismo token o bloquear un token nuevo.

- [ ] **Step 2: Ejecutar rojo**

```powershell
node --experimental-strip-types --test tests/auth-google-token-gate.test.mjs
```

Expected: FAIL porque el helper todavía no existe.

- [ ] **Step 3: Implementar el guard mínimo**

Usar `useRef<string | null>` en `useGoogleAuthFlow`. Antes de llamar al login, comparar el token, registrar el token como procesado y ejecutar el handler. Estabilizar `handleGoogleLogin` con `useCallback` únicamente si ESLint lo requiere, conservando sus dependencias actuales.

En `useGoogleLogin.ts`, evitar estado derivado innecesario del efecto solo si puede hacerse sin cambiar la interfaz; en caso contrario, limitar el cambio a satisfacer las reglas de hooks sin alterar respuestas.

- [ ] **Step 4: Ejecutar verde**

```powershell
node --experimental-strip-types --test tests/auth-google-token-gate.test.mjs
.\node_modules\.bin\eslint.cmd features/auth/hooks/useGoogleAuthFlow.ts features/auth/hooks/useGoogleLogin.ts
node --test tests/auth-*.test.mjs
```

Expected: todas pasan.

---

### Task 5: Formularios Auth compatibles con reglas de React

**Files:**
- Modify: `features/auth/components/RecoverPassword/ResetPasswordForm.tsx`
- Modify: `features/auth/components/RecoverPassword/ValidateCodeForm.tsx`
- Modify: `features/auth/components/register/RegisterForm.tsx`
- Modify: `features/auth/screen/RecoverPasswordScreen.tsx`
- Modify: `features/auth/screen/ResetPasswordScreen.tsx`
- Modify: `features/auth/screen/ValidateCode.tsx`
- Modify: `features/auth/screen/RegisterScreen.tsx`

**Interfaces:**
- Conserva props, textos visibles, validaciones y navegación.

- [ ] **Step 1: Ejecutar lint rojo y guardar el conteo**

```powershell
.\node_modules\.bin\eslint.cmd "features/auth/**/*.{ts,tsx}" context/SessionProvider.tsx services/auth/authSession.ts services/asyncStorageService.ts
```

Expected: FAIL con componentes creados durante render, imports desordenados, patrones vacíos y variables no utilizadas.

- [ ] **Step 2: Corregir solo defectos técnicos**

- Mover `ValidationIcon` fuera de los componentes.
- Eliminar variables/imports no utilizados.
- Ordenar imports.
- Reemplazar parámetros con patrón vacío por componentes sin argumento cuando sea equivalente.
- Mantener intactos esquemas, textos, estilos, handlers y destinos.

- [ ] **Step 3: Ejecutar verde**

```powershell
.\node_modules\.bin\eslint.cmd "features/auth/**/*.{ts,tsx}" context/SessionProvider.tsx services/auth/authSession.ts services/asyncStorageService.ts
node --test tests/auth-*.test.mjs
```

Expected: cero errores y cero advertencias en el alcance Auth.

---

### Task 6: Retirada segura del validador de sesión legado

**Files:**
- Delete if verified unused: `features/auth/hooks/useValidateTokenAuth.ts`
- Delete if verified unused: `services/auth/authSession.ts`
- Modify if verified unused: `features/auth/service/authService.ts`
- Modify: `tests/auth-http-contract.test.mjs`

**Interfaces:**
- `SessionProvider` y `checkSession()` permanecen.
- Se elimina `ValidateToken()` únicamente si no existe consumidor productivo.

- [ ] **Step 1: Confirmar consumidores**

```powershell
rg -n --glob "!**/.git/**" --glob "!node_modules/**" "useAuthSession|useValidateTokenAuth|ValidateToken|isLoggedIn|authSession" app features context hooks lib services
```

Expected: solo las propias definiciones, sin imports productivos. Si aparece cualquier consumidor, detener esta tarea y conservar el símbolo correspondiente.

- [ ] **Step 2: Retirar únicamente el legado confirmado**

Eliminar los dos archivos sin consumidores, retirar `ValidateToken()` y su import de tipo. Actualizar el contrato HTTP para dejar de exigir el endpoint legado de validación, conservando el contrato de `checkSession`.

- [ ] **Step 3: Verificar la refactorización**

```powershell
rg -n --glob "!**/.git/**" --glob "!node_modules/**" "useAuthSession|useValidateTokenAuth|ValidateToken|isLoggedIn|authSession" app features context hooks lib services
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
node --test tests/auth-*.test.mjs
```

Expected: la búsqueda no encuentra símbolos legados, TypeScript pasa y todos los contratos Auth pasan. Esta tarea es una retirada de código muerto, por lo que la prueba es que no existen consumidores y que compilación más contratos permanecen verdes.

---

### Task 7: Verificación completa y ALI-NX3

**Files:**
- No production changes planned.

- [ ] **Step 1: Verificar contratos y tipos**

```powershell
node --experimental-strip-types --test tests/auth-*.test.mjs
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
```

Expected: exit 0, cero fallos.

- [ ] **Step 2: Verificar lint Auth y suite disponible**

```powershell
.\node_modules\.bin\eslint.cmd "features/auth/**/*.{ts,tsx}" context/SessionProvider.tsx services/asyncStorageService.ts features/user/hooks/useLogout.ts
node --test tests/*.test.mjs
```

Expected: exit 0, cero errores/advertencias Auth y cero tests fallidos.

- [ ] **Step 3: Identificar una sola conexión del dispositivo**

```powershell
adb devices -l
```

Seleccionar un único serial ALI-NX3 y usar `-s <serial>` en todos los comandos posteriores para evitar `more than one device/emulator`.

- [ ] **Step 4: Verificar paquete instalado y abrir Auth**

```powershell
adb -s <serial> shell pm list packages | Select-String "com.fflorescuba.appreservas"
adb -s <serial> logcat -c
adb -s <serial> shell monkey -p com.fflorescuba.appreservas -c android.intent.category.LAUNCHER 1
```

Comprobar mediante UI Automator que aparece la pantalla de login o cerrar una sesión de prueba de forma controlada si el dispositivo ya está autenticado.

- [ ] **Step 5: Probar en el dispositivo**

Usar UI Automator/ADB sin imprimir las credenciales para:

- Completar email y contraseña de la cuenta de prueba.
- Pulsar Ingresar una sola vez.
- Verificar que la app sale de la pantalla de login.
- Volver a login mediante logout y confirmar una sola navegación.
- Abrir recuperación de contraseña y comprobar la validación local sin solicitar un OTP innecesario.

- [ ] **Step 6: Revisar errores nativos**

```powershell
adb -s <serial> logcat -d -v brief ReactNativeJS:E AndroidRuntime:E *:S
```

Expected: sin `FATAL EXCEPTION`, crashes ni errores Auth nuevos.

## Completion Audit

- [ ] No cambió ningún endpoint Auth vigente.
- [ ] No cambió ninguna ruta final.
- [ ] Cada cambio de comportamiento tiene evidencia rojo/verde.
- [ ] Los contratos Auth pasan.
- [ ] TypeScript pasa.
- [ ] ESLint Auth queda limpio.
- [ ] La suite completa disponible pasa.
- [ ] El ALI-NX3 inicia y completa el flujo de login de prueba sin crash.
- [ ] No se modificó lógica de otros dominios.
