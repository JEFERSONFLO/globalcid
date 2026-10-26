# Optimización del arranque de la app — Plan de implementación

> **Para ejecución:** usar `superpowers:executing-plans` en esta misma sesión. No usar subagentes ni Git por indicación expresa del usuario.

**Objetivo:** Mostrar Login y Home sin esperar inicializaciones que no necesitan para su primer renderizado.

**Arquitectura:** `RootLayout` mantendrá solamente infraestructura global y la validación de sesión. Un límite autenticado montará wallet, usuario, viaje, sockets y notificaciones únicamente cuando `sessionValid` sea verdadero, reutilizando un solo navegador.

**Tecnologías:** Expo Router 57, React Native 0.86, React 19, TanStack Query 5, Firebase y Node Test Runner.

## Restricciones globales

- No cambiar diseño, colores, textos, espaciado ni navegación visible.
- Mantener `<StatusBar hidden />`.
- No modificar endpoints ni backend.
- No agregar dependencias.
- No revisar ni utilizar Git.
- No usar subagentes.
- Escribir y observar fallar cada prueba antes de modificar producción.

---

### Tarea 1: Proteger el árbol privado por sesión

**Archivos:**
- Modificar: `app/_layout.tsx`
- Crear: `tests/startup-optimization-contract.test.mjs`

**Interfaz:**
- Consume: `useSession(): { sessionValid: boolean }`.
- Produce: `AuthenticatedProviders({ children })`, que monta providers privados solo con sesión válida.
- Conserva: un solo componente `Stack` y un solo `StatusBar`.

- [ ] **Paso 1: escribir la prueba fallida**

La prueba debe leer `app/_layout.tsx` y exigir:

```js
test("los servicios privados solo se montan con sesión válida", () => {
  assert.match(layout, /function SessionAwareApp\(\)/);
  assert.match(layout, /const \{ sessionValid \} = useSession\(\)/);
  assert.match(layout, /if \(!sessionValid\) return <AppNavigator \/>/);
  assert.match(layout, /<AuthenticatedProviders>[\s\S]*<AppNavigator \/>/);
});
```

También debe contar exactamente una aparición JSX de `<Stack` y conservar
`<StatusBar hidden />`.

- [ ] **Paso 2: ejecutar la prueba y confirmar RED**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/startup-optimization-contract.test.mjs
```

Resultado esperado: falla porque `SessionAwareApp` y
`AuthenticatedProviders` todavía no existen.

- [ ] **Paso 3: implementar el límite autenticado mínimo**

En `app/_layout.tsx`:

1. Extraer el navegador y overlays universales a `AppNavigator`.
2. Crear `AuthenticatedProviders` con:
   `DriverModeProvider`, `WalletProvider`, `WalletValidationProvider`,
   `CurrentTripProvider`, `SocketProvider`, `ChatSocketProvider` y
   `UserMeProvider`.
3. Mantener `CustomAlert` dentro del árbol de `WalletValidationProvider`.
4. Crear `SessionAwareApp`, consumir `useSession` y retornar directamente
   `AppNavigator` sin providers privados cuando `sessionValid` sea falso.
5. Conservar `SafeAreaProvider`, `GestureHandlerRootView`,
   `ProvidersResetBoundary`, `QueryClientProvider`, `SessionProvider` y la
   infraestructura pública fuera del límite.

- [ ] **Paso 4: confirmar GREEN**

Ejecutar la prueba de la tarea y:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
```

Resultado esperado: prueba y TypeScript pasan.

---

### Tarea 2: Inicializar notificaciones una sola vez y con el provider correcto

**Archivos:**
- Modificar: `app/_layout.tsx`
- Modificar: `hooks/root/useAppInitialization.ts`
- Probar: `tests/startup-optimization-contract.test.mjs`

**Interfaz:**
- Consume: `NotificationProviderMessage` y `useFirebaseNotifications`.
- Produce: exactamente una llamada a `useFirebaseNotifications`, dentro del
  árbol autenticado y envuelta por `NotificationProviderMessage`.

- [ ] **Paso 1: ampliar la prueba y confirmar RED**

Agregar aserciones que:

```js
assert.doesNotMatch(initialization, /useFirebaseNotifications/);
assert.equal(
  (layout.match(/useFirebaseNotifications\(\)/g) ?? []).length,
  1,
);
assert.match(layout, /<NotificationProviderMessage>[\s\S]*<NotificationsWrapper>/);
```

Ejecutar la prueba. Debe fallar porque el hook se invoca actualmente desde dos
lugares y el provider que consume el hook no está montado.

- [ ] **Paso 2: implementar el único punto de inicialización**

1. Retirar `useFirebaseNotifications` de `useAppInitialization`.
2. Sustituir el provider de notificaciones no relacionado del layout por
   `NotificationProviderMessage`.
3. Mantener `NotificationsWrapper` dentro de ese provider y dentro del límite
   autenticado.
4. No alterar listeners, permisos, token FCM ni temas de actualización.

- [ ] **Paso 3: confirmar GREEN**

Ejecutar la prueba de contrato y TypeScript. Deben pasar y solo debe existir una
llamada a `useFirebaseNotifications()`.

---

### Tarea 3: Retirar la ubicación del arranque global

**Archivos:**
- Modificar: `hooks/root/useAppInitialization.ts`
- Probar: `tests/startup-optimization-contract.test.mjs`

**Interfaz:**
- Produce: `useAppInitialization(): { fontsLoaded: boolean }`.
- El hook deja de solicitar permisos o posición durante el montaje raíz.

- [ ] **Paso 1: escribir la prueba fallida**

Agregar:

```js
test("la inicialización raíz solo carga recursos esenciales", () => {
  assert.doesNotMatch(initialization, /expo-location/);
  assert.doesNotMatch(initialization, /requestForegroundPermissionsAsync/);
  assert.doesNotMatch(initialization, /getCurrentPositionAsync/);
  assert.match(initialization, /useFonts/);
});
```

Ejecutarla y confirmar que falla por la importación y las llamadas actuales.

- [ ] **Paso 2: implementar el cambio mínimo**

Eliminar del hook la importación de `expo-location` y el efecto
`requestLocation`. Mantener únicamente la carga de `SpaceMono` y el retorno
`{ fontsLoaded }`. No mover automáticamente la solicitud de ubicación a otra
pantalla en esta tarea; las pantallas que ya la requieran conservan sus propios
flujos.

- [ ] **Paso 3: confirmar GREEN**

Ejecutar la prueba de contrato, TypeScript y ESLint sobre:

```powershell
node .\node_modules\eslint\bin\eslint.js "app/_layout.tsx" "hooks/root/useAppInitialization.ts"
```

---

### Tarea 4: Verificación automatizada completa

**Archivos:**
- Probar: todos los archivos modificados y `tests/*.test.mjs`.

- [ ] **Paso 1: ejecutar pruebas enfocadas**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/startup-optimization-contract.test.mjs tests/root-layout-contract.test.mjs tests/wallet-session-contract.test.mjs tests/auth-session-flow-contract.test.mjs
```

- [ ] **Paso 2: validar tipos y lint**

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
node .\node_modules\eslint\bin\eslint.js "app/_layout.tsx" "hooks/root/useAppInitialization.ts" "context/WalletContext.tsx" "context/WalletValidationContext.tsx"
```

- [ ] **Paso 3: ejecutar toda la suite**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/*.test.mjs
```

Resultado esperado: todas las pruebas pasan sin regresiones.

---

### Tarea 5: Medición en dispositivo físico

**Archivos:**
- Consultar: `.expo/metro-clean.stdout.log`
- No modificar archivos.

- [ ] **Paso 1: preparar medición pública**

Limpiar logs mediante ADB y pedir al usuario que cierre y abra la app sin
sesión. El usuario realiza toda interacción física.

- [ ] **Paso 2: registrar Login**

Separar el tiempo `Android Bundled` reportado por Metro del tiempo total indicado
por el usuario. Comprobar que no aparezcan solicitudes de wallet, usuario,
viajes ni conexiones socket antes del login.

- [ ] **Paso 3: preparar medición autenticada**

Pedir al usuario iniciar sesión, cerrar completamente la app y volver a abrirla.
No escribir credenciales ni automatizar el login.

- [ ] **Paso 4: registrar Home y servicios**

Medir hasta Home y comprobar después del renderizado que wallet, usuario,
viajes, sockets y notificaciones se inicialicen sin errores.

- [ ] **Paso 5: repetir con caché caliente**

Cerrar y abrir una vez más, registrar el segundo tiempo y comparar:

- Metro frío frente a Metro caliente;
- Login antes y después;
- Home antes y después.

No declarar una mejora de rendimiento hasta contar con estas mediciones.
