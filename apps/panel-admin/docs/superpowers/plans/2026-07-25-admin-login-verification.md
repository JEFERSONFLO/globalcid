# Admin Login Verification Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mostrar y validar el código de correo únicamente cuando el backend active el desafío de login administrativo.

**Architecture:** El servicio mantiene el contrato HTTP y un helper puro normaliza errores. La página conserva el estado del flujo y el formulario solo renderiza la presentación correspondiente.

**Tech Stack:** React 19, TypeScript 5.9, Axios, TanStack Query, Vite, Node test runner.

## Global Constraints

- No almacenar contraseña ni código en localStorage/sessionStorage.
- No registrar payloads, contraseñas, códigos ni respuestas sensibles.
- Reutilizar `POST /auth/login` y las cookies HttpOnly existentes.
- Mantener el diseño claro/oscuro actual.

### Task 1: Contrato testeable

**Files:**
- Modify: `package.json`
- Modify: `src/features/auth/auth/interfaces/LoginInterface.ts`
- Modify: `src/features/auth/auth/service/auth.service.ts`
- Create: `src/features/auth/auth/service/auth.service.test.ts`

- [x] Añadir script `test` con el runner nativo de Node.
- [x] Escribir pruebas que fallen para payload con/sin código y errores conocidos.
- [x] Implementar `buildLoginPayload` y `getLoginError`.
- [x] Ejecutar las pruebas hasta obtener verde.

### Task 2: Estado del desafío

**Files:**
- Modify: `src/features/auth/auth/hooks/useLogin.ts`
- Modify: `src/features/auth/auth/page/login.tsx`

- [x] Usar `handleLoginAsync`.
- [x] Activar el desafío solo con `LOGIN_VERIFICATION_REQUIRED`.
- [x] Mantenerlo activo para códigos inválidos.
- [x] Recargar únicamente después del login exitoso.
- [x] Permitir volver al formulario normal limpiando el código.

### Task 3: Formulario OTP

**Files:**
- Modify: `src/features/auth/auth/components/form/form.login.tsx`

- [x] Agregar propiedades del desafío.
- [x] Mostrar aviso y campo de seis dígitos accesible.
- [x] Bloquear credenciales durante el desafío.
- [x] Adaptar botones, loading y validación.

### Task 4: Verificación final

- [x] Ejecutar `npm test`.
- [ ] Ejecutar ESLint (bloqueado por un error previo de `minimatch`).
- [x] Ejecutar TypeScript enfocado y Vite build.
- [x] Revisar que no existan logs o almacenamiento de contraseña/código.

### Task 5: Ocultar credenciales durante el desafío OTP

**Files:**
- Modify: `src/features/auth/auth/service/auth.contract.test.mjs`
- Modify: `src/features/auth/auth/service/auth.contract.ts`
- Modify: `src/features/auth/auth/components/form/form.login.tsx`

**Interfaces:**
- Consumes: `verificationRequired: boolean` recibido por `FormLogin`.
- Produces: `getLoginFormVisibility(verificationRequired: boolean)` con
  `{ showCredentials: boolean; showVerification: boolean }`.

- [x] Escribir una prueba que exija credenciales visibles en el estado normal y
  ocultas durante el desafío OTP.
- [x] Ejecutar `npm test` y comprobar que falla porque
  `getLoginFormVisibility` todavía no existe.
- [x] Implementar `getLoginFormVisibility` como helper puro.
- [x] Usar el helper para renderizar correo, contraseña y `remember_session`
  únicamente cuando `showCredentials` sea verdadero.
- [x] Mantener aviso, código OTP y botón para volver únicamente cuando
  `showVerification` sea verdadero.
- [x] Ejecutar `npm test`, la comprobación TypeScript enfocada y
  `.\node_modules\.bin\vite.cmd build`.
