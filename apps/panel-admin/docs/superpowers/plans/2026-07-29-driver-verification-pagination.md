# Driver Verification Pagination Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mostrar correctamente los conductores y la metadata de paginación devuelta por `driver/admin/all`.

**Architecture:** Un contrato pequeño define los filtros y la respuesta `{ data, meta }`, reutilizando `Meta`. El servicio serializa los filtros, React Query separa la caché por filtros y la pantalla conecta el resultado paginado con el `DataTable` existente.

**Tech Stack:** TypeScript 5.9, React 19, TanStack Query 5, Axios, Node test runner, MUI.

## Global Constraints

- Reutilizar `Meta` desde `src/interfaces/Meta.interface.ts`.
- No modificar `DataTable` ni crear otra interfaz de metadata.
- La búsqueda y el estado se procesan en el backend.
- Conservar búsqueda, estado, página y límite en la URL.
- No ejecutar comandos que modifiquen Git.

---

### Task 1: Contrato paginado de conductores

**Files:**
- Create: `src/features/drivers/valid-driver/contracts/driver-list.contract.ts`
- Create: `src/features/drivers/valid-driver/contracts/driver-list.contract.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces: `DriverListFilters`, `DriverListResponse` y `buildDriverListQuery(filters): URLSearchParams`.
- `DriverListResponse` contiene `data: Driver[]` y `meta: Meta`.

- [ ] **Step 1: Escribir una prueba que exija los parámetros paginados**

La prueba importa `buildDriverListQuery`, construye filtros con espacios en
`search` y verifica:

```js
assert.deepEqual(Object.fromEntries(query), {
  page: "2",
  limit: "25",
  search: "ABC-123",
  status: "Pending",
});
```

También verifica que búsqueda vacía y estado ausente no se envíen.

- [ ] **Step 2: Ejecutar la prueba y verificar RED**

Run:

```powershell
node --experimental-strip-types --test src/features/drivers/valid-driver/contracts/driver-list.contract.test.mjs
```

Expected: FAIL porque el módulo del contrato todavía no existe.

- [ ] **Step 3: Implementar el contrato mínimo**

Crear:

```ts
import type { Meta } from "../../../../interfaces/Meta.interface";
import type { Driver, DriverStatus } from "../types/driver.type";

export interface DriverListFilters {
  page: number;
  limit: number;
  search?: string;
  status?: DriverStatus;
}

export interface DriverListResponse {
  data: Driver[];
  meta: Meta;
}

export function buildDriverListQuery(
  filters: DriverListFilters,
): URLSearchParams {
  const query = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });
  const search = filters.search?.trim();
  if (search) query.set("search", search);
  if (filters.status) query.set("status", filters.status);
  return query;
}
```

- [ ] **Step 4: Registrar la prueba en el script existente**

Añadir la ruta del nuevo test al script `test` de `package.json`, sin cambiar
las demás rutas.

- [ ] **Step 5: Ejecutar la prueba y verificar GREEN**

Run:

```powershell
pnpm test
```

Expected: todas las pruebas pasan.

### Task 2: Servicio, hook y pantalla paginados

**Files:**
- Modify: `src/features/drivers/valid-driver/services/Driver.service.ts`
- Modify: `src/features/drivers/valid-driver/hook/useDriver.ts`
- Modify: `src/features/drivers/valid-driver/pages/DriverVerificationPanel.tsx`

**Interfaces:**
- Consumes: `DriverListFilters`, `DriverListResponse` y `buildDriverListQuery`.
- Produces: `fetchDriver(filters): Promise<DriverListResponse>` y `useDriver(filters)`.

- [ ] **Step 1: Corregir el servicio**

Cambiar `fetchDriver` para recibir `DriverListFilters`, enviar
`buildDriverListQuery(filters)` como `params` y devolver
`Promise<DriverListResponse>`. Mantener `driver/admin/all` y propagar el error
después de `handleApiError` si TypeScript no reconoce esa función como
`never`.

- [ ] **Step 2: Corregir el hook**

Cambiar `useDriver` para recibir filtros, usar:

```ts
queryKey: ["drivers", filters]
queryFn: () => fetchDriver(filters)
```

y devolver la respuesta paginada sin seleccionar solamente `data`.

- [ ] **Step 3: Conectar estado y URL en la pantalla**

Inicializar `page` y `limit` desde parámetros positivos de la URL, con valores
por defecto `1` y `10`. Construir filtros con `useMemo` y llamar
`useDriver(filters)`. Actualizar la sincronización de URL para incluir los
cuatro valores.

Al cambiar búsqueda o estado, ejecutar `setPage(1)`. Al cambiar límite,
actualizar el límite y ejecutar `setPage(1)`.

- [ ] **Step 4: Conectar la respuesta con `DataTable`**

Usar:

```tsx
data={driversQuery.data?.data ?? []}
meta={driversQuery.data?.meta}
page={page}
limit={limit}
onPageChange={setPage}
onLimitChange={handleLimitChange}
```

Eliminar el filtrado local y el contador duplicado porque `meta.total` y la
paginación existente ya describen el resultado completo.

- [ ] **Step 5: Mostrar fallos recuperables**

Si `driversQuery.isError`, mostrar un `Alert` con botón `Reintentar` que llame
`driversQuery.refetch()`. Mantener página y filtros al reintentar.

- [ ] **Step 6: Verificar tipado, lint y build**

Run:

```powershell
pnpm test
pnpm lint
pnpm build
```

Expected: pruebas, ESLint, TypeScript y Vite terminan correctamente.
