# Alineación mínima del arranque Expo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Alinear Expo con el runtime Android verificado y retirar del árbol de rutas el parche inefectivo de ScrollView sin eliminar su contenido.

**Architecture:** `app.config.js` será coherente con las propiedades nativas de Android: Hermes y New Architecture habilitados. El parche global dejará de ejecutarse y se conservará como archivo de texto ignorado por Expo Router.

**Tech Stack:** Expo SDK 57, React Native 0.86, Expo Router, Android Gradle, TypeScript.

## Global Constraints

- No modificar rutas ni navegación.
- No modificar ESLint ni corregir sus 121 reportes.
- No tocar autenticación, tokens, sockets, notificaciones, logs o lógica de negocio.
- No instalar ni actualizar dependencias.
- No introducir rutas absolutas ni separadores específicos de Windows.
- No usar Git ni crear commits.

---

### Task 1: Alinear la configuración Expo

**Files:**
- Modify: `app.config.js`

**Interfaces:**
- Consumes: propiedades Expo `jsEngine` y `newArchEnabled`.
- Produces: configuración declarativa coherente con `android/gradle.properties`.

- [ ] **Step 1: Verificar el estado previo**

Run:

```powershell
Select-String -Path app.config.js -Pattern 'jsEngine|newArchEnabled'
Select-String -Path android\gradle.properties -Pattern 'hermesEnabled|newArchEnabled'
```

Expected: Expo declara `jsc`/`false` y Android declara `true`/`true`.

- [ ] **Step 2: Aplicar el cambio mínimo**

En `app.config.js`, dejar exactamente:

```js
jsEngine: "hermes",
newArchEnabled: true,
```

- [ ] **Step 3: Verificar la configuración efectiva**

Run:

```powershell
pnpm exec expo config --type public
```

Expected: salida con `jsEngine: hermes` y `newArchEnabled: true`.

### Task 2: Retirar el parche global del árbol de rutas

**Files:**
- Modify: `app/_layout.tsx`
- Move: `app/patchScrollView.ts` to `app/patchScrollView.legacy.txt`

**Interfaces:**
- Consumes: import lateral `./patchScrollView`.
- Produces: layout sin monkey patch y archivo histórico ignorado por Expo Router.

- [ ] **Step 1: Verificar el estado previo**

Run:

```powershell
rg -n "patchScrollView" app
```

Expected: import en `app/_layout.tsx` y archivo TypeScript activo.

- [ ] **Step 2: Retirar únicamente la importación**

Eliminar de `app/_layout.tsx`:

```ts
import './patchScrollView';
```

- [ ] **Step 3: Preservar el archivo como texto**

Renombrar:

```text
app/patchScrollView.ts
```

a:

```text
app/patchScrollView.legacy.txt
```

El contenido debe permanecer idéntico.

- [ ] **Step 4: Verificar que Expo Router no lo trate como ruta**

Run:

```powershell
rg -n "patchScrollView" app --glob "*.ts" --glob "*.tsx"
```

Expected: ninguna coincidencia.

### Task 3: Verificación estática y física

**Files:**
- Verify only: `app.config.js`
- Verify only: `app/_layout.tsx`
- Verify only: `app/patchScrollView.legacy.txt`

**Interfaces:**
- Consumes: configuración y estructura producidas por Tasks 1 y 2.
- Produces: evidencia de compilación y arranque compatible.

- [ ] **Step 1: Ejecutar TypeScript**

Run:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: exit code 0.

- [ ] **Step 2: Ejecutar Expo Doctor**

Run:

```powershell
pnpm exec expo-doctor
```

Expected: no nuevos fallos respecto del baseline 15/17.

- [ ] **Step 3: Buscar rutas absolutas en los archivos modificados**

Run:

```powershell
rg -n "[A-Za-z]:\\\\|/Users/|/home/" app.config.js app\_layout.tsx
```

Expected: ninguna coincidencia.

- [ ] **Step 4: Compilar e instalar Android**

Run:

```powershell
pnpm exec expo run:android --device "ALI_NX3" --no-bundler
```

Expected: `BUILD SUCCESSFUL` e instalación del APK.

- [ ] **Step 5: Validar el arranque**

Iniciar Metro, conectar el puerto 8081 mediante ADB y abrir el development client.

Expected:

- Metro completa el bundle;
- no aparece la advertencia de ruta `patchScrollView.ts`;
- el proceso `com.fflorescuba.appreservas` permanece activo;
- la aplicación presenta interfaz o un diálogo nativo sobre ella.
