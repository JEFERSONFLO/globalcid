# Plan de implementación: optimización del Home del pasajero

> **Para ejecución:** usar `superpowers:executing-plans` y completar las tareas
> en orden, dentro de esta sesión, sin subagentes ni operaciones con Git.

**Objetivo:** ordenar y reforzar el Home del pasajero, sus fuentes de datos y sus
contratos con el backend sin modificar su diseño visible, navegación ni reglas
de negocio.

**Arquitectura:** el Home será un módulo de composición y cada dato permanecerá
en su dominio. React Query administrará las rutas; providers compartidos
administrarán usuario, billetera y score; un hook puro coordinará la
actualización. Los contratos públicos del backend solo cambiarán si una prueba
demuestra que son incorrectos.

**Tecnologías:** Expo 57, React Native 0.86, React 19, Expo Router, TypeScript 6,
TanStack React Query 5, Axios, Socket.IO y NestJS.

## Restricciones globales

- No cambiar diseño visible, colores, distribución ni animaciones.
- No cambiar reglas de negocio.
- No usar Git.
- No usar subagentes.
- No cambiar endpoints o rutas públicas por motivos cosméticos.
- El usuario realizará todas las interacciones físicas solicitadas.
- Cada corrección funcional comenzará con una prueba que falle.

---

### Tarea 1: fijar los contratos actuales del Home

**Archivos:**

- Crear: `tests/home-api-contract.test.mjs`
- Crear: `tests/home-structure-contract.test.mjs`
- Revisar: `features/routes/services/routes.service.ts`
- Revisar: `features/user/service/UserService.ts`
- Revisar: `features/user/service/WalletService.ts`
- Revisar: `features/user/service/score/scoreService.ts`
- Revisar: `features/home/service/devices/devices.api.ts`
- Revisar backend:
  `src/presentation/rest/app/user/user.controller.ts`,
  `src/presentation/rest/app/credits/credits.controller.ts`,
  `src/presentation/rest/app/score/score.controller.ts`,
  `src/presentation/rest/app/routes/route.controller.ts`,
  `src/presentation/rest/app/devices/devices.controller.ts` y
  `src/presentation/websocket/presence/presence.gateway.ts`

**Interfaces:**

- Consume: endpoints REST y eventos WebSocket existentes.
- Produce: inventario comprobable de contratos que las tareas posteriores deben
  conservar.

- [ ] **Paso 1: escribir pruebas que describan los contratos REST**

La prueba debe leer los servicios como texto y comprobar como mínimo:

```js
assert.match(routeService, /api\.get\(["'`]\/?app\/route\/all/);
assert.match(routeService, /type/);
assert.match(userService, /api\.get\(["'`]\/user\/me["'`]\)/);
assert.match(walletService, /api\.get\(["'`]\/credits\/me["'`]\)/);
assert.match(scoreService, /api\.get\(["'`]\/score\/me["'`]\)/);
assert.match(deviceService, /api\.post\(["'`]\/devices\/token-fcm["'`]/);
```

- [ ] **Paso 2: escribir pruebas de estructura que inicialmente fallen**

Comprobar que no existan `.txt` dentro de `features/home`, que el módulo use
directorios en minúsculas y que no permanezca el nivel redundante
`components/Header/components`.

- [ ] **Paso 3: ejecutar las pruebas y registrar el fallo esperado**

Ejecutar:

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/home-api-contract.test.mjs tests/home-structure-contract.test.mjs
```

Resultado esperado: el contrato de API pasa y la estructura falla por los
archivos históricos y carpetas actuales.

- [ ] **Paso 4: contrastar frontend y backend sin modificar endpoints**

Confirmar autenticación, parámetros y forma de respuesta para:

```text
GET /user/me
GET /credits/me
GET /score/me
GET /app/route/all?type=QUICK
GET /app/route/all?type=RESERVED
POST /devices/token-fcm
WebSocket: solicitud y respuesta de vehículos disponibles
```

Si coinciden, documentar en la prueba que se conservan. Si no coinciden, añadir
primero una prueba específica que reproduzca la incompatibilidad antes de
planear cualquier modificación pública.

---

### Tarea 2: normalizar servicios y tipos de datos compartidos

**Archivos:**

- Crear: `features/user/wallet/types.ts`
- Crear: `features/user/score/types.ts`
- Crear o mover: `features/devices/types.ts`
- Crear o mover: `features/devices/services/deviceService.ts`
- Modificar: `features/routes/services/routes.service.ts`
- Modificar: `features/routes/types/Route.ts`
- Modificar: `features/user/service/WalletService.ts`
- Modificar: `features/user/service/score/scoreService.ts`
- Eliminar después de actualizar consumidores:
  `features/home/service/devices/devices.api.ts`
  y `features/home/types/devices/devices.type.ts`
- Probar: `tests/home-api-contract.test.mjs`

**Interfaces:**

- Produce:

```ts
export type TripMode = "QUICK" | "RESERVED";
export async function getRoutes(type: TripMode): Promise<Route[]>;

export interface WalletSummary {
  amount: number;
  credits: number;
  subscription: SubscriptionInfo | null;
}
export async function getWalletSummary(): Promise<WalletSummary>;

export interface ScoreSummary {
  currentScore: number | null;
}
export async function getScoreSummary(): Promise<ScoreSummary>;

export interface DeviceTokenRegistration {
  fcmToken: string;
  platform: string;
  deviceBrand: string;
  deviceModel: string;
}
export async function registerDeviceToken(
  data: DeviceTokenRegistration,
): Promise<void>;
```

- [ ] **Paso 1: ampliar la prueba para exigir funciones claras y rutas estables**

La prueba debe fallar mientras existan `RouteService`, `WalletMe`, `Score` y
`sendTokenToServer` como nombres ambiguos, pero debe exigir que los paths HTTP
permanezcan iguales.

- [ ] **Paso 2: ejecutar la prueba y confirmar el fallo por nombres/tipos**

Usar el comando de la tarea 1. El fallo esperado debe mencionar al menos una
función nueva ausente.

- [ ] **Paso 3: implementar los tipos y servicios mínimos**

Cada servicio debe retornar `response.data` con su tipo concreto. En el `catch`
debe lanzar el error normalizado; nunca debe finalizar sin `return` ni `throw`.
La URL de rutas debe construirse con parámetros Axios:

```ts
const response = await api.get<Route[]>("/app/route/all", {
  params: { type },
});
return response.data;
```

- [ ] **Paso 4: actualizar todos los imports consumidores**

Usar `rg` para localizar cada nombre anterior y actualizarlo. No dejar aliases
temporales si no existen consumidores externos.

- [ ] **Paso 5: ejecutar contrato, TypeScript y ESLint**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/home-api-contract.test.mjs
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
.\node_modules\.bin\eslint.cmd "features/routes/**/*.{ts,tsx}" "features/user/**/*.{ts,tsx}" "features/devices/**/*.{ts,tsx}"
```

---

### Tarea 3: unificar billetera, suscripción y score

**Archivos:**

- Crear: `features/user/wallet/WalletProvider.tsx`
- Crear: `features/user/score/ScoreProvider.tsx`
- Crear: `tests/home-summary-state-contract.test.mjs`
- Modificar: `app/_layout.tsx`
- Modificar consumidores de `useWallet`, `useWalletMe` y `useScore`
- Eliminar: `context/WalletContext.tsx`
- Eliminar: `features/user/hooks/wallet/useWallet.ts`
- Reubicar o eliminar: `features/user/hooks/score/useScore.ts`

**Interfaces:**

- Produce:

```ts
interface AsyncResource<T> {
  data: T | null;
  loading: boolean;
  refreshing: boolean;
  errorMessage: string | null;
  refetch(): Promise<void>;
  clear(): void;
}

export function useWallet(): AsyncResource<WalletSummary> & {
  isSubscribed: boolean;
};

export function useScore(): AsyncResource<ScoreSummary>;
```

- [ ] **Paso 1: escribir una prueba que detecte providers duplicados**

Exigir que `app/_layout.tsx` contenga exactamente un `WalletProvider`, que no
importe `context/WalletContext`, y que Home consuma una sola fuente de billetera.

- [ ] **Paso 2: escribir una prueba para la regla del Score**

Extraer una función pura:

```ts
export function getDisplayedScore(
  score: number | null,
): string {
  return score === null ? "0" : String(score);
}
```

Probar `null`, `0`, `4.5` y `5`; específicamente `4.5` debe producir `"4.5"` y
no `"5"`.

- [ ] **Paso 3: ejecutar y confirmar los fallos**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/home-summary-state-contract.test.mjs
```

- [ ] **Paso 4: implementar providers únicos**

Los providers deben usar `useCallback` para `refetch`, iniciar la carga una vez,
conservar datos durante refrescos y exponer errores seguros. `clear()` debe
restablecer datos y errores para que el cierre de sesión no deje información
anterior.

- [ ] **Paso 5: corregir el árbol de providers**

Dejar una sola instancia de `WalletProvider`; ubicar `ScoreProvider` junto a los
providers de usuario. No cambiar el orden de navegación ni la interfaz visible.

- [ ] **Paso 6: actualizar consumidores y verificar**

Ejecutar la prueba específica, TypeScript y ESLint sobre providers y
consumidores modificados.

---

### Tarea 4: implementar una actualización coordinada y honesta

**Archivos:**

- Crear: `features/home/hooks/homeRefresh.ts`
- Crear: `features/home/hooks/useHomeRefresh.ts`
- Crear: `tests/home-refresh.test.mjs`
- Modificar: `features/home/screen/HomeScreen.tsx`
- Eliminar si queda sin consumidores: `hooks/app/useRefreshAppData.ts`
- Revisar y retirar del Home: `features/trips/hooks/useTrips.ts`

**Interfaces:**

- Produce:

```ts
export type HomeRefreshTask = () => void | Promise<unknown>;

export async function settleHomeRefresh(
  tasks: readonly HomeRefreshTask[],
): Promise<PromiseSettledResult<unknown>[]>;

export function useHomeRefresh(): {
  refreshing: boolean;
  refreshHome(): Promise<void>;
};
```

- [ ] **Paso 1: escribir pruebas de éxito y fallo parcial**

Probar que `settleHomeRefresh`:

```js
// Ejecuta todas las tareas.
// Espera promesas lentas.
// Acepta tareas void como una emisión WebSocket.
// Devuelve fulfilled/rejected sin rechazar todo el refresco.
```

- [ ] **Paso 2: ejecutar y comprobar el fallo por módulo ausente**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/home-refresh.test.mjs
```

- [ ] **Paso 3: implementar `settleHomeRefresh`**

```ts
export async function settleHomeRefresh(tasks: readonly HomeRefreshTask[]) {
  return Promise.allSettled(tasks.map((task) => Promise.resolve().then(task)));
}
```

- [ ] **Paso 4: implementar `useHomeRefresh`**

Debe coordinar `user.refetch`, `wallet.refetch`, `score.refetch`, las consultas
`["routes", "QUICK"]` y `["routes", "RESERVED"]`, y la emisión de vehículos
disponibles. No debe volver a crear `useTrips` si esos viajes no se muestran en
Home.

- [ ] **Paso 5: reemplazar el refresco actual de `HomeScreen`**

`HomeScreen` conservará el mismo `FlatList`, estilos y composición. Solo
reemplazará su lógica interna por:

```ts
const { refreshing, refreshHome } = useHomeRefresh();
```

- [ ] **Paso 6: verificar pruebas, tipos y lint**

Ejecutar la prueba específica y las verificaciones de TypeScript/ESLint para
`features/home` y los hooks tocados.

---

### Tarea 5: corregir estados y acciones sin alterar el diseño

**Archivos:**

- Modificar/reubicar componentes actuales de cabecera y pestañas.
- Crear: `features/home/components/header/Score.tsx`
- Crear: `features/home/components/header/WalletSummary.tsx`
- Crear: `features/home/components/header/HomeMenu.tsx`
- Modificar: `features/user/hooks/useLogout.ts` solo si necesita una interfaz
  reutilizable adicional.
- Crear: `tests/home-ui-contract.test.mjs`

**Interfaces:**

- Consume: `useWallet()`, `useScore()`, `useLogout()` y `useRoutes(type)`.
- Produce: los mismos elementos visuales y textos existentes, con estados
  correctos.

- [ ] **Paso 1: escribir pruebas de contrato de UI**

Exigir:

```text
Score usa el valor recibido y no un literal fijo.
HomeMenu invoca postLogout.
Las pestañas consumen error/isLoading/isFetching de React Query.
Las listas usan item.id como key.
```

- [ ] **Paso 2: ejecutar y confirmar fallos**

Ejecutar `tests/home-ui-contract.test.mjs`; los fallos esperados incluyen el
score fijo, logout simulado, errores ignorados y claves basadas en índice.

- [ ] **Paso 3: realizar las correcciones mínimas**

Mantener todas las propiedades de estilo actuales. Para listas:

```tsx
keyExtractor={(item) => item.id}
```

Para logout:

```tsx
const { postLogout, loading } = useLogout();
<TouchableOpacity onPress={postLogout} disabled={loading}>
```

Los estados de error o carga deben reutilizar las áreas y tipografía existentes;
no añadir nuevos patrones visuales.

- [ ] **Paso 4: ejecutar prueba, TypeScript y ESLint**

Confirmar cero errores y advertencias en los archivos del Home modificados.

---

### Tarea 6: reorganizar carpetas y retirar archivos históricos

**Archivos:**

- Mover:
  `features/home/screen/HomeScreen.tsx` →
  `features/home/screens/HomeScreen.tsx`
- Mover y normalizar:
  `features/home/components/Header/**` →
  `features/home/components/header/**`
- Mover y normalizar:
  `features/home/components/Tabs/**` →
  `features/home/components/tabs/**`
- Renombrar:
  `features/home/components/Initial.component.tsx` →
  `features/home/components/HomeContent.tsx`
- Crear: `features/home/index.ts`
- Eliminar:
  `features/home/components/CarDestinations/Destinations.txt`,
  `features/home/components/Routes/RoutesAvailablesTrip.txt` y
  `features/home/components/Routes/RoutesAvailablesTripFast.txt`
- Eliminar archivos de tipos Home que hayan quedado sin consumidores.
- Modificar todos los imports afectados.

**Interfaces:**

- Produce:

```ts
export { default as HomeScreen } from "./screens/HomeScreen";
```

- [ ] **Paso 1: confirmar con `rg` que los `.txt` no tienen consumidores**

Buscar cada nombre sin extensión y referencias a sus rutas. Si aparece un
consumidor real, migrarlo primero al componente vigente; no eliminarlo a ciegas.

- [ ] **Paso 2: mover archivos en grupos pequeños**

Usar `Move-Item` únicamente con rutas literales verificadas dentro de `C:\app`;
después de cada grupo actualizar imports y ejecutar TypeScript.

- [ ] **Paso 3: cambiar el punto de entrada**

`app/(tabs)/index.tsx` debe importar:

```ts
import { HomeScreen } from "@/features/home";
```

- [ ] **Paso 4: eliminar históricos confirmados y tipos sin consumidores**

Eliminar solo los archivos listados cuya búsqueda haya resultado vacía.

- [ ] **Paso 5: ejecutar contratos de estructura, TypeScript y ESLint**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/home-structure-contract.test.mjs tests/home-ui-contract.test.mjs
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
.\node_modules\.bin\eslint.cmd "features/home/**/*.{ts,tsx}" "app/(tabs)/index.tsx"
```

---

### Tarea 7: decidir y, solo si es crucial, corregir contratos backend

**Archivos condicionales:**

- Backend:
  `src/presentation/rest/app/routes/route.controller.ts`
- DTO de consulta de rutas localizado durante la tarea 1.
- Caso de uso y prueba de rutas correspondientes.
- `src/presentation/websocket/presence/presence.gateway.ts`
- Pruebas backend específicas existentes o nuevas junto al módulo afectado.

**Interfaces:**

- Conserva por defecto:
  `GET /app/route/all?type=QUICK|RESERVED`.
- Conserva por defecto los eventos WebSocket actuales.

- [ ] **Paso 1: revisar la evidencia de las tareas 1–6**

Si los contratos coinciden, marcar esta tarea como “sin cambio backend
necesario” y continuar. No cambiar nombres por estética.

- [ ] **Paso 2: si existe un defecto, escribir primero una prueba backend**

La prueba debe reproducir exactamente el defecto: por ejemplo, rechazo de un
`type` inválido o respuesta a un evento diferente del emitido por el frontend.

- [ ] **Paso 3: ejecutar la prueba y confirmar el fallo correcto**

Usar el comando de prueba definido por el `package.json` del backend para el
archivo específico, sin ejecutar cambios de base de datos ni operaciones
destructivas.

- [ ] **Paso 4: implementar la corrección mínima compatible**

Preferir validación de DTO o alias de compatibilidad antes que romper un endpoint
consumido. Actualizar frontend y backend juntos únicamente si el contrato
actual es incorrecto.

- [ ] **Paso 5: ejecutar prueba específica y suite backend relevante**

No afirmar que el backend fue modificado correctamente sin resultados nuevos de
las pruebas.

---

### Tarea 8: verificación integral y prueba física dirigida por el usuario

**Archivos:**

- Verificar todo el alcance anterior.
- No crear ni modificar código durante la comprobación salvo que aparezca un
  defecto reproducible; en ese caso volver a la tarea correspondiente y aplicar
  TDD.

- [ ] **Paso 1: ejecutar todas las pruebas frontend**

```powershell
node --experimental-default-type=module --experimental-strip-types --test tests/*.test.mjs
```

- [ ] **Paso 2: ejecutar TypeScript**

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
```

- [ ] **Paso 3: ejecutar ESLint del alcance**

```powershell
.\node_modules\.bin\eslint.cmd "features/home/**/*.{ts,tsx}" "features/routes/**/*.{ts,tsx}" "features/user/**/*.{ts,tsx}" "features/devices/**/*.{ts,tsx}" "app/(tabs)/index.tsx" "app/_layout.tsx"
```

- [ ] **Paso 4: ejecutar pruebas backend solo si hubo cambios backend**

Ejecutar primero las pruebas específicas y después la suite relevante. Registrar
conteos y códigos de salida.

- [ ] **Paso 5: iniciar observación sin controlar el dispositivo**

Pedir al usuario, una acción por vez:

```text
1. Iniciar sesión y entrar al Home.
2. Deslizar hacia abajo para actualizar.
3. Cambiar entre Reservas rápidas y Programar viaje.
4. Abrir y cerrar el menú.
5. Ejecutar Cerrar sesión al final.
```

Después de cada confirmación, observar logs y estado mediante herramientas de
solo lectura. No pulsar, escribir ni navegar por el usuario.

- [ ] **Paso 6: comparar el resultado con los criterios de terminación**

Confirmar explícitamente:

```text
Diseño visible sin cambios.
Navegación intacta.
Sin consultas duplicadas del Home.
Score real.
Refresco completo incluso ante fallo parcial.
Contratos frontend/backend coincidentes.
Pruebas, TypeScript y ESLint correctos.
Sin errores relevantes en dispositivo.
```
