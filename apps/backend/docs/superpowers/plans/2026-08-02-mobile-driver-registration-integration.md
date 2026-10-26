# Mobile Driver Registration Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Do not use subagents for this plan.

**Goal:** Alinear exclusivamente el flujo `features/Driver/regiset-coount` con el backend autenticado, hacerlo reanudable y completar de forma verificable el registro ficticio de una cuenta de prueba.

**Architecture:** La app conserva `api` y su `baseURL` existente `https://globalcid.vynacode.com`. Los servicios del registro comparten autenticación y errores; las pantallas dejan de depender de IDs guardados en memoria; el repositorio backend del registro calcula cada transición mediante los registros realmente completados, sin cambiar Prisma.

**Tech Stack:** Expo 57, React Native 0.86, TypeScript 6, Axios 1.18, Node test runner, NestJS 11, Jest 30, Prisma 7.

## Global Constraints

- No usar Git ni GitHub.
- No usar subagentes.
- No modificar Prisma, migraciones ni archivos generados.
- No modificar `features/Driver/Register`.
- No corregir errores ajenos al registro, incluidos los de `VerificationScreen.tsx`.
- Limitar cambios móviles a `features/Driver/regiset-coount`, su ruta Expo y pruebas específicas.
- Limitar cambios backend a `register-driver-account` y sus pruebas específicas.
- Respaldar cada archivo existente antes de modificarlo.
- No guardar correo, contraseña ni token de la cuenta de prueba en archivos o logs.

---

### Task 1: Crear snapshots restaurables

**Files:**
- Create: `C:/app-backups/2026-08-02-driver-registration/manifest.md`
- Back up: servicios, hooks y pantallas afectados bajo `C:/app/features/Driver/regiset-coount`
- Back up: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts`
- Back up: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`

**Interfaces:**
- Consumes: archivos originales antes de cualquier edición.
- Produces: copias `.bak`, hashes SHA-256 y pasos exactos de restauración.

- [ ] **Step 1: Enumerar el alcance exacto**

Respaldar como mínimo los archivos que resulten afectados de estas unidades:

```text
C:/app/features/Driver/regiset-coount/components/steps/driver/Account-driver
C:/app/features/Driver/regiset-coount/components/steps/driver/Face-driver
C:/app/features/Driver/regiset-coount/components/steps/driver/Document-vehicles
C:/app/features/Driver/regiset-coount/components/steps/driver/photos-driver
C:/app/features/Driver/regiset-coount/screen/DriverRegistrationScreen.tsx
src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts
src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts
```

- [ ] **Step 2: Copiar y verificar**

Copiar cada original con sufijo `.bak`, calcular SHA-256 de original y copia y detener la implementación si algún par no coincide.

- [ ] **Step 3: Crear manifiesto**

Enumerar originales, copias y archivos nuevos. La restauración copiará los `.bak` de vuelta retirando el sufijo y eliminará solamente los archivos nuevos listados.

### Task 2: Fijar el contrato móvil mediante pruebas

**Files:**
- Create: `C:/app/tests/driver-account-registration-contract.test.mjs`
- Modify: servicios dentro de `C:/app/features/Driver/regiset-coount`

**Interfaces:**
- Consumes: instancia compartida `api` y sesión central.
- Produces: endpoints protegidos, campos multipart exactos y ausencia de IP privada.

- [ ] **Step 1: Escribir RED del contrato HTTP**

Crear pruebas de contrato que lean únicamente el árbol activo y comprueben:

```js
assert.doesNotMatch(sourceTree, /192\.168\./);
assert.match(profileScreen, /append\(["']avatarUrl["']/);
assert.match(faceHook, /append\(["']faceurl["']/);
assert.match(documentScreen, /append\(["']documenturl["']/);
assert.match(photoScreen, /append\(["']phofile["']/);
```

También exigir los ocho endpoints `/register-driver-account-guard/...` y rechazar `/register-driver/...` dentro del árbol activo.

- [ ] **Step 2: Ejecutar RED**

Run from `C:/app`: `node --test tests/driver-account-registration-contract.test.mjs`

Expected: FAIL por la IP fija y servicios heredados del árbol activo.

- [ ] **Step 3: Implementar GREEN mínimo**

Retirar o convertir `services/upload.service.ts` y `services/driver.service.ts` para que usen `api` y endpoints autenticados, o eliminar sus imports activos sin borrar archivos. No definir otra `baseURL`.

- [ ] **Step 4: Ejecutar GREEN**

Run: `node --test tests/driver-account-registration-contract.test.mjs`

Expected: PASS.

### Task 3: Unificar errores, sesión y propiedad autenticada

**Files:**
- Modify: `C:/app/features/Driver/regiset-coount/components/steps/driver/Account-driver/service/Account.service.ts`
- Modify: servicios `Face.service.ts`, `Vehicle.service.ts`, `Seat.v2.service.ts`, `Documents.service.ts`, `Photos.service.ts`, `routerDriver.service.ts`
- Modify: `C:/app/features/Driver/regiset-coount/screen/DriverRegistrationScreen.tsx`

**Interfaces:**
- Consumes: `api`, interceptor Bearer y DTO sin propiedad confiada al cliente.
- Produces: datos tipados o excepción con el mensaje real del backend.

- [ ] **Step 1: Escribir RED de propiedad y errores**

Añadir pruebas que fallen si un servicio exige o construye `driverId`/`vehicleId`, si captura un error y retorna `undefined`, o si reemplaza un mensaje Axios válido por texto genérico.

- [ ] **Step 2: Ejecutar RED**

Run: `node --test tests/driver-account-registration-contract.test.mjs`

Expected: FAIL en servicios con `catch (error: any)` inconsistente y hooks que tratan `undefined` como respuesta.

- [ ] **Step 3: Implementar helper local de error**

Crear dentro de `regiset-coount` una utilidad tipada:

```ts
export function getDriverRegistrationError(error: unknown, fallback: string): Error
```

Debe conservar `response.data.message`, distinguir falta de respuesta y usar el fallback solo para errores desconocidos.

- [ ] **Step 4: Simplificar servicios**

Usar `api` en todos los pasos, verificar sesión con `ensureTokenExists(await getToken())`, no duplicar `Authorization` cuando el interceptor lo añade y relanzar siempre un `Error`.

- [ ] **Step 5: Retirar IDs volátiles**

Quitar `userId` y `vehicleId` como dependencias funcionales de `DriverRegistrationScreen`, rostro, documentos y galería. Conservar solamente las respuestas necesarias para mostrar confirmaciones.

- [ ] **Step 6: Ejecutar GREEN**

Run: `node --test tests/driver-account-registration-contract.test.mjs`

Expected: PASS.

### Task 4: Corregir alias y reanudación del flujo móvil

**Files:**
- Modify: `Account-driver.Step.tsx`
- Modify: `useCreateDriverProfile.ts`
- Modify: `useFaceDriverStep.ts`
- Modify: `DriverRegistrationScreen.tsx`

**Interfaces:**
- Consumes: alias local válido y `step/postion` del backend.
- Produces: reanudación exclusivamente basada en estado remoto.

- [ ] **Step 1: Escribir RED**

Exigir mediante prueba que no exista `Math.random()` para alias, que no se use `step_face_driver` en AsyncStorage y que `stepPosition` sea la fuente de reanudación.

- [ ] **Step 2: Ejecutar RED**

Run: `node --test tests/driver-account-registration-contract.test.mjs`

Expected: FAIL por alias aleatorio y marcador local de rostro.

- [ ] **Step 3: Implementar validación local determinista**

Aceptar alias de 3 a 20 caracteres que cumpla `/^[A-Za-z0-9_]+$/`. No llamar al endpoint inexistente `driver/profile/check-alias`; la unicidad final, si aplica, queda en el backend.

- [ ] **Step 4: Eliminar marcadores locales de pasos**

Retirar `step_face_driver` y cualquier decisión equivalente. Al montar el wizard, consultar `step/postion`; al completar un bloque, invalidar/refrescar la query `['step']` antes de avanzar.

- [ ] **Step 5: Ejecutar GREEN**

Run: `node --test tests/driver-account-registration-contract.test.mjs`

Expected: PASS.

### Task 5: Hacer correctas las transiciones de grupos múltiples

**Files:**
- Modify: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`
- Modify: `src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository.ts`
- Modify: `Document-vehicle.Step.tsx`
- Modify: `Photos-driver.Step.tsx`

**Interfaces:**
- Consumes: 3 tipos de rostro, 4 tipos de documento y 8 tipos de foto vehicular.
- Produces: `FACE_VERIFICATION → VEHICLE`, `VEHICLE_DOCUMENTS → VEHICLE_GALLERY` y `VEHICLE_GALLERY → ROUTES_VEHICLE` solo cuando el grupo está completo.

- [ ] **Step 1: Escribir RED backend**

Añadir pruebas para estos conteos de tipos distintos:

```text
Rostro: FRONTAL, IZQUIERDA, DERECHA = 3
Documentos: SOAT, LICENSE, PROPERTY_CARD, TECHNICAL_REVIEW = 4
Fotos: FRONT, BACK, LEFT_SIDE, RIGHT_SIDE, DASHBOARD, FRONT_SEATS, REAR_SEATS, LICENSE_PLATE = 8
```

Una carga parcial debe conservar el paso actual. La última carga requerida debe avanzar exactamente una vez.

- [ ] **Step 2: Ejecutar RED backend**

Run: `pnpm test -- --runInBand infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts`

Expected: FAIL porque hoy el primer archivo avanza el paso.

- [ ] **Step 3: Implementar conteo transaccional**

Después de cada upsert/creación, contar tipos distintos pertenecientes al perfil o vehículo autenticado y llamar `stepupdate` solamente al alcanzar el total requerido. La creación inicial del perfil debe establecer `FACE_VERIFICATION` para que un reinicio no vuelva a `PROFILE_INITIAL`.

- [ ] **Step 4: Escribir RED móvil contra duplicados**

Exigir que documentos no se suban desde la tarjeta y nuevamente desde Continuar. Exigir que la secuencia de fotos mantenga un conjunto local de éxitos, sin depender de una lectura de estado React atrasada al terminar el bucle.

- [ ] **Step 5: Implementar GREEN móvil**

Los documentos se cargan una sola vez al confirmar el bloque. La galería acumula tipos confirmados en una variable local durante la secuencia y llama `onComplete` cuando los ocho uploads respondieron correctamente.

- [ ] **Step 6: Ejecutar GREEN focalizado**

Run backend y móvil:

```text
pnpm test -- --runInBand infrastructure/persistence/prisma/app/driver/register-driver-account.repository.spec.ts
node --test tests/driver-account-registration-contract.test.mjs
```

Expected: PASS.

### Task 6: Verificación estática limitada al registro

**Files:**
- Verify: todos los archivos modificados de `regiset-coount`
- Verify: backend `register-driver-account`

**Interfaces:**
- Consumes: implementación completa.
- Produces: evidencia sin corregir módulos externos.

- [ ] **Step 1: Ejecutar pruebas de la app**

Run from `C:/app`: `$files=(Get-ChildItem tests -Filter '*.test.mjs').FullName; node --test $files`

Expected: 64 pruebas existentes más las nuevas, todas PASS.

- [ ] **Step 2: Ejecutar TypeScript focalizado**

Usar un `tsconfig` temporal fuera de `C:/app` que incluya solamente `regiset-coount`, sus imports y la ruta Expo. No modificar `tsconfig.json`. Documentar por separado los cinco errores globales preexistentes de `VerificationScreen.tsx`.

- [ ] **Step 3: Ejecutar backend**

Run:

```text
pnpm exec tsc -p tsconfig.build.json --noEmit --incremental false --pretty false
pnpm test -- --runInBand --no-cache
```

Expected: compilación 0 y suite backend completa PASS.

### Task 7: Completar la cuenta de prueba y validar el emulador

**Files:**
- Create outside source tree: fixtures temporales de imagen eliminables al finalizar.
- Update: manifiesto de respaldo con resultados, nunca con credenciales o token.

**Interfaces:**
- Consumes: credenciales proporcionadas en conversación, catálogo real de layouts/rutas y endpoints protegidos.
- Produces: cuenta de prueba en `COMPLETED`, archivos bajo `uploads/Files/User/{accountId}/Driver` y evidencia sin secretos.

- [ ] **Step 1: Preparar datos únicos en memoria**

Usar alias `TestDriver-<timestamp>`, placa `TST-<suffix>`, Toyota Hiace 2024, fechas válidas y archivos PNG/JPEG ficticios. No escribir credenciales ni token en scripts.

- [ ] **Step 2: Iniciar sesión y consultar posición**

Enviar login a `https://globalcid.vynacode.com/login`, conservar el token solamente en una variable del proceso y llamar `step/postion`. Detenerse si la cuenta no corresponde o la sesión falla.

- [ ] **Step 3: Ejecutar pasos faltantes en orden**

Perfil, tres rostros, vehículo, layout/asientos, cuatro documentos, ocho fotos y una a tres rutas válidas. Después de cada grupo consultar `step/postion` y verificar la transición esperada antes de continuar.

- [ ] **Step 4: Verificar almacenamiento**

Confirmar que las URLs retornadas empiezan con:

```text
https://globalcid.vynacode.com/uploads/Files/User/{accountId}/Driver/
```

Confirmar que los archivos equivalentes existen localmente bajo `uploads/Files/User/{accountId}/Driver`.

- [ ] **Step 5: Verificar finalización y emulador**

Confirmar `step = COMPLETED`. En el emulador activo, iniciar sesión o refrescar sesión, abrir el acceso al modo conductor y verificar que la app muestre estado pendiente de aprobación en lugar de repetir el wizard o activar un conductor aprobado.

- [ ] **Step 6: Finalizar manifiesto**

Registrar hashes, archivos realmente modificados, comandos de restauración y resultados de pruebas. No registrar contraseña, JWT ni datos sensibles.
