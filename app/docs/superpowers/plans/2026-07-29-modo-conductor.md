# Modo conductor — Plan de implementación

> **Para ejecución:** usar `superpowers:executing-plans` inline. No usar Git ni subagentes.

**Objetivo:** Restaurar el flujo Perfil → Modo conductor usando el estado y paso reales del backend.

**Arquitectura:** Exponer la operación ya existente mediante `DriverController`, mantener la delegación al caso de uso y repositorio, y centralizar en frontend una decisión pura de navegación.

**Tecnologías:** NestJS 11, Jest 30, Expo Router 57, TanStack Query 5, TypeScript y Node Test Runner.

## Restricciones globales

- `prisma/schema.prisma`, migraciones y datos Prisma son intocables sin una nueva autorización explícita del usuario.
- No cambiar diseño, colores ni estructura visual.
- No crear lógica Prisma en controllers.
- No agregar dependencias.
- No usar Git ni subagentes.
- Cada cambio de producción requiere una prueba que haya fallado primero.

---

### Tarea 1: Exponer la validación de conductor en el backend

**Archivos:**
- Crear: backend `src/presentation/rest/app/driver/driver-mode.contract.spec.ts`
- Modificar: backend `src/presentation/rest/app/driver/driver.controller.ts`

**Produce:** `GET /driver/valid/status`, protegido por `JwtGuard`, que llama
`DriverUseCase.driverValid(account.id)`.

- [ ] Escribir una prueba de metadata y delegación que exija la ruta estática,
  el guard y el uso de `CurrentAccount`.
- [ ] Ejecutar la prueba y confirmar que falla porque el método del controller
  no existe.
- [ ] Añadir `driverValidStatus()` antes de `driverDetails()` sin modificar caso
  de uso, repositorio ni Prisma.
- [ ] Ejecutar la prueba enfocada y confirmar que pasa.

---

### Tarea 2: Alinear el contrato frontend con Prisma

**Archivos:**
- Crear: `features/profile/driverMode/driverModeDecision.ts`
- Crear: `tests/driver-mode-contract.test.mjs`
- Modificar: `features/profile/service/statusDriver.service.ts`

**Produce:**

```ts
type DriverRegistrationStep =
  | "SELECT_SEAT_VEHICLE"
  | "FACE_VERIFICATION"
  | "VEHICLE"
  | "VEHICLE_DOCUMENTS"
  | "VEHICLE_GALLERY"
  | "ROUTES_VEHICLE"
  | "COMPLETED";

function getDriverModeDecision(status): DriverModeDecision;
```

- [ ] Escribir pruebas para `Approved`, `Pending` incompleto, `Pending`
  completado, `Rejected`, `noaccount` y respuesta desconocida.
- [ ] Confirmar RED porque la función todavía no existe.
- [ ] Implementar la función pura y los tipos exactos.
- [ ] Quitar `getToken`, `ensureTokenExists` y el header manual del servicio;
  usar `api.get<StatusValidDriver>("/driver/valid/status")`.
- [ ] Confirmar GREEN.

---

### Tarea 3: Ejecutar la consulta solo al pulsar y aplicar la decisión

**Archivos:**
- Modificar: `features/profile/hooks/useDriverStatus.ts`
- Modificar: `features/profile/components/config/config.tsx`
- Probar: `tests/driver-mode-contract.test.mjs`

**Produce:** consulta con `enabled: false` y navegación/alerta derivada de
`getDriverModeDecision`.

- [ ] Ampliar la prueba para exigir `enabled: false`, uso de la función pura,
  `router.replace` para el panel y `stepsItem: "PROFILE_INITIAL"` para una
  cuenta inexistente.
- [ ] Confirmar RED contra el código actual.
- [ ] Implementar el cambio mínimo; usar `isFetching` para el modal accionado
  manualmente y manejar explícitamente un `refetch()` sin datos.
- [ ] Corregir el `useEffect` de elementos para que no capture una versión
  obsoleta de `toggleMode`, sin cambiar la presentación.
- [ ] Confirmar GREEN, TypeScript y ESLint.

---

### Tarea 4: Verificación backend y frontend

- [ ] Ejecutar la prueba enfocada del controller backend.
- [ ] Ejecutar toda la suite backend y confirmar cero fallos.
- [ ] Ejecutar las pruebas frontend enfocadas y toda `tests/*.test.mjs`.
- [ ] Ejecutar TypeScript y ESLint del alcance.
- [ ] Confirmar mediante búsqueda que no cambió ningún archivo Prisma y que el
  servicio frontend no construye bearer manual.

---

### Tarea 5: Validación física guiada

- [ ] Pedir al usuario volver a Perfil → Modo conductor.
- [ ] Verificar según la respuesta real:
  - aprobado → panel;
  - pendiente incompleto → paso exacto;
  - pendiente completo → alerta;
  - rechazado → alerta;
  - sin cuenta → paso inicial.
- [ ] Revisar logs y confirmar que `GET /driver/valid/status` responde sin error.
