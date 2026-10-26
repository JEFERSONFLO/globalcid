# Estabilización técnica Fase 0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recuperar compilación, análisis estático y ejecución Android verificables para `C:\app` sin modificar Prisma, backend, dependencias ni comportamiento funcional deliberado.

**Architecture:** La estabilización avanza desde configuración y código muerto hacia verificadores estáticos y finalmente runtime Android. Cada herramienta se ejecuta de forma independiente para que un fallo no oculte la causa de otro; los errores se corrigen por lotes pequeños y se vuelven a medir.

**Tech Stack:** Expo SDK 57, React Native 0.86, TypeScript 6, ESLint flat config, pnpm 10, Android/ADB.

## Global Constraints

- No ejecutar `pnpm install`, `pnpm update` ni modificar el lockfile.
- No modificar Prisma, migraciones, datos ni backend.
- No revisar ni modificar Git y no crear commits.
- No ocultar módulos con exclusiones amplias de TypeScript.
- No degradar reglas de ESLint para silenciar errores.
- No cambiar comportamiento de negocio sin detener ese punto y documentarlo.
- Usar un solo serial ADB aunque el mismo dispositivo aparezca mediante dos transportes.
- Aplicar ediciones exclusivamente con `apply_patch`.

---

### Task 1: Eliminar el bloqueo sintáctico y sanear TypeScript

**Files:**
- Delete: `features/Driver/regiset-coount/components/steps/driver/Vehicle-driver/components/Form.component.tsx`
- Modify: `tsconfig.json`
- Modify: `docs/audits/2026-07-26-auditoria-integral-app-movil.md`

**Interfaces:**
- Consumes: configuración base `expo/tsconfig.base`.
- Produces: un programa TypeScript que puede enumerar errores reales sin detenerse en el placeholder.

- [ ] **Step 1: Confirmar que el placeholder continúa sin referencias**

Run:

```powershell
rg -n --glob '!features/Driver/regiset-coount/components/steps/driver/Vehicle-driver/components/Form.component.tsx' 'Form\.component|Vehicle-driver/components/Form|components/Form' .
```

Expected: ninguna referencia en código fuente.

- [ ] **Step 2: Eliminar el placeholder inválido**

Eliminar únicamente:

```text
features/Driver/regiset-coount/components/steps/driver/Vehicle-driver/components/Form.component.tsx
```

- [ ] **Step 3: Limpiar `tsconfig.json`**

Dejar `include` exactamente con:

```json
[
  "**/*.ts",
  "**/*.tsx",
  ".expo/types/**/*.ts",
  "expo-env.d.ts"
]
```

- [ ] **Step 4: Corregir la ruta de evidencia del informe**

Cambiar la referencia errónea `Account-driver` por `Vehicle-driver` en el hallazgo del placeholder.

- [ ] **Step 5: Verificar configuración y ausencia del archivo**

Run:

```powershell
Get-Content -Raw tsconfig.json | ConvertFrom-Json | Out-Null
Test-Path "features\Driver\regiset-coount\components\steps\driver\Vehicle-driver\components\Form.component.tsx"
```

Expected: JSON válido y `False`.

### Task 2: Obtener y clasificar el diagnóstico TypeScript completo

**Files:**
- Modify: archivos fuente concretos reportados por TypeScript, únicamente para sintaxis/tipos.
- Create: `docs/audits/2026-07-26-fase-0-resultados.md`

**Interfaces:**
- Consumes: programa TypeScript saneado por Task 1.
- Produces: salida reproducible, inventario de errores y correcciones estáticas comprobadas.

- [ ] **Step 1: Ejecutar el compilador directamente**

Run:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: proceso finalizado; `0` si está limpio o salida completa con errores atribuibles.

- [ ] **Step 2: Registrar el baseline**

Anotar en el informe de resultados:

- comando;
- código de salida;
- total de errores;
- archivos afectados;
- categorías.

- [ ] **Step 3: Corregir un lote homogéneo**

Para cada lote:

1. seleccionar errores mecánicos de una sola categoría;
2. confirmar el contrato real en consumidores/tipos;
3. editar únicamente archivos afectados;
4. no inventar comportamiento para satisfacer el tipo.

- [ ] **Step 4: Volver a ejecutar TypeScript después de cada lote**

Run:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: el lote corregido desaparece y no aumenta el número de errores.

- [ ] **Step 5: Cerrar TypeScript o registrar bloqueo funcional**

Expected ideal: exit code `0`.  
Si un error requiere una decisión de negocio, registrar archivo, línea, alternativas e impacto antes de solicitar dirección.

### Task 3: Recuperar ESLint ejecutable

**Files:**
- Modify: `eslint.config.js`
- Modify: archivos fuente reportados por ESLint, solo para correcciones no funcionales inequívocas.
- Modify: `docs/audits/2026-07-26-fase-0-resultados.md`

**Interfaces:**
- Consumes: `eslint-config-expo/flat` instalado.
- Produces: análisis de código fuente que termina sin inspeccionar artefactos generados.

- [ ] **Step 1: Extender ignores generados**

Configurar:

```js
ignores: [
  ".expo/**",
  "dist/**",
  "node_modules/**",
  "android/**",
  "ios/**",
]
```

- [ ] **Step 2: Ejecutar ESLint sobre fuentes**

Run:

```powershell
.\node_modules\.bin\eslint.cmd app components context features hooks services utils --ext .ts,.tsx
```

Expected: proceso finalizado o error concreto de compatibilidad de versión.

- [ ] **Step 3: Distinguir configuración de hallazgos fuente**

- Si ESLint vuelve a fallar dentro del plugin/configuración, registrar paquetes y stack; no instalar ni degradar sin autorización.
- Si ESLint enumera hallazgos, corregir solo problemas inequívocos y volver a ejecutar.

- [ ] **Step 4: Registrar resultado**

Anotar comando, código de salida, errores, warnings y cualquier incompatibilidad que requiera cambios de paquetes.

### Task 4: Diagnosticar compatibilidad Expo sin instalar

**Files:**
- Modify: `docs/audits/2026-07-26-fase-0-resultados.md`

**Interfaces:**
- Consumes: manifiestos y paquetes instalados.
- Produces: lista exacta de incompatibilidades y separación entre bloqueantes y actualizaciones recomendadas.

- [ ] **Step 1: Ejecutar Expo Doctor**

Run:

```powershell
pnpm exec expo-doctor
```

Expected: resumen completo de comprobaciones.

- [ ] **Step 2: Obtener versiones recomendadas sin modificar**

Run:

```powershell
pnpm exec expo install --check
```

Expected: lista de diferencias; no debe instalar paquetes.

- [ ] **Step 3: Documentar decisiones**

Clasificar cada diferencia:

- bloquea build;
- advertencia de compatibilidad;
- deuda aceptable temporalmente;
- requiere autorización para actualizar.

### Task 5: Verificar y seleccionar el dispositivo Android

**Files:**
- Modify: `docs/audits/2026-07-26-fase-0-resultados.md`

**Interfaces:**
- Consumes: transportes ADB activos.
- Produces: variable de sesión `$taskAdbSerial` con un único serial operativo.

- [ ] **Step 1: Enumerar dispositivos**

Run:

```powershell
adb devices -l
```

Expected: al menos una línea con modelo `ALI_NX3` y estado `device`.

- [ ] **Step 2: Elegir un solo transporte**

Usar el transporte mDNS estable que ya fue confirmado, siempre que continúe en estado `device`:

```powershell
$taskAdbSerial = "adb-A9FRUT4117001629-7P99mg._adb-tls-connect._tcp."
adb -s $taskAdbSerial get-state
```

Expected: `device`.

- [ ] **Step 3: Confirmar identidad y Android**

Run:

```powershell
adb -s $taskAdbSerial shell getprop ro.product.model
adb -s $taskAdbSerial shell getprop ro.build.version.release
```

Expected: modelo y versión legibles.

### Task 6: Compilar, instalar y abrir en el dispositivo

**Files:**
- Modify: archivos Android/configuración solo si el build revela un defecto concreto dentro del alcance.
- Modify: `docs/audits/2026-07-26-fase-0-resultados.md`

**Interfaces:**
- Consumes: TypeScript/ESLint diagnosticados y dispositivo ADB operativo.
- Produces: evidencia de build, instalación, lanzamiento y logs iniciales.

- [ ] **Step 1: Confirmar nuevamente ADB**

Run:

```powershell
adb -s $taskAdbSerial get-state
```

Expected: `device`. Si falla, avisar al usuario y esperar reconexión.

- [ ] **Step 2: Ejecutar Android sin instalar dependencias**

Run:

```powershell
pnpm run android -- --device $taskAdbSerial
```

Expected: Gradle compila, APK se instala y Expo abre la actividad.

- [ ] **Step 3: Confirmar el paquete instalado**

Run:

```powershell
adb -s $taskAdbSerial shell pm list packages com.fflorescuba.appreservas
```

Expected:

```text
package:com.fflorescuba.appreservas
```

- [ ] **Step 4: Confirmar actividad y proceso**

Run:

```powershell
adb -s $taskAdbSerial shell pidof com.fflorescuba.appreservas
adb -s $taskAdbSerial shell dumpsys activity activities
```

Expected: PID no vacío y actividad del paquete presente.

- [ ] **Step 5: Revisar error fatal inicial**

Limpiar log antes del lanzamiento, volver a abrir y revisar:

```powershell
adb -s $taskAdbSerial logcat -c
adb -s $taskAdbSerial shell monkey -p com.fflorescuba.appreservas -c android.intent.category.LAUNCHER 1
adb -s $taskAdbSerial logcat -d -t 500
```

Expected: sin `FATAL EXCEPTION` atribuible al paquete ni error JavaScript fatal de arranque.

### Task 7: Auditoría final de la Fase 0

**Files:**
- Modify: `docs/audits/2026-07-26-fase-0-resultados.md`

**Interfaces:**
- Consumes: evidencia de Tasks 1–6.
- Produces: estado final verificable y lista exacta de pendientes autorizables.

- [ ] **Step 1: Repetir verificaciones estáticas desde cero**

Run:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
.\node_modules\.bin\eslint.cmd app components context features hooks services utils --ext .ts,.tsx
pnpm exec expo-doctor
```

- [ ] **Step 2: Repetir evidencia de dispositivo**

Run:

```powershell
adb -s $taskAdbSerial get-state
adb -s $taskAdbSerial shell pidof com.fflorescuba.appreservas
```

- [ ] **Step 3: Revisar restricciones**

Confirmar documentalmente:

- Prisma no modificado;
- backend no modificado;
- ninguna instalación/actualización ejecutada;
- Git no revisado ni modificado deliberadamente;
- un solo dispositivo usado para comandos de instalación.

- [ ] **Step 4: Emitir resultado**

Marcar cada criterio como:

- verificado;
- fallido con evidencia;
- pendiente de autorización;
- bloqueado por desconexión externa.
