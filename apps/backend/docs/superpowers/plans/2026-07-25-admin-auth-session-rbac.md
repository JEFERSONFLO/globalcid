# Admin Auth, Session and Staff RBAC Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Asegurar de extremo a extremo el login, la sesión única, las rutas privadas, los permisos Staff individuales y el logout del panel administrativo.

**Architecture:** El backend construye un contexto administrativo fresco desde JWT, sesión, cuenta, rol y `StaffPermission`, y aplica permisos declarativos por endpoint. El frontend trata la sesión y el acceso como estados independientes y autoritativos, limpia TanStack Query al cerrar sesión y nunca confía en la ocultación visual como autorización.

**Tech Stack:** NestJS 11, Prisma 7, PostgreSQL, Jest 30, React 19, TypeScript, Axios, TanStack Query y Vite.

## Global Constraints

- No modificar `prisma/schema.prisma`.
- No leer, actualizar ni eliminar `Permission` o `AdminAccess`.
- Normalizar únicamente `StaffModule`, `StaffPermission`, `StafRolePermission` y `StaffRole`.
- No instalar dependencias.
- Mantener una sola sesión activa por cuenta administrativa.
- No introducir bypass por nombre de rol, incluido `Administrador`.
- No registrar JWT, cookies, contraseñas, OTP ni payloads sensibles.
- Preservar cambios no relacionados en ambos worktrees.
- Implementar cada cambio de comportamiento con TDD.

---

### Task 1: Catálogo Staff RBAC idempotente

**Files:**
- Create: `prisma/admin-staff-rbac.catalog.ts`
- Create: `prisma/seed-admin-staff-rbac-permissions.ts`
- Create: `src/admin-staff-rbac-catalog.spec.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `ADMIN_STAFF_MODULES`, `ADMIN_STAFF_PERMISSIONS`.
- Produces: `seedAdminStaffRbacPermissions(prismaClient)` y el script
  `seed:admin-staff-rbac`.
- Preserva claves actuales mediante `upsert({ where: { key } })`.

- [ ] **Step 1: Escribir la prueba fallida del catálogo**

La prueba debe comprobar que cada permiso tiene clave única, módulo existente,
nombre y descripción; además debe exigir las claves:

```ts
[
  'view_dashboard',
  'view_analytics',
  'view_users',
  'suspend_users',
  'delete_users',
  'view_admin',
  'add_admin',
  'update_admin',
  'view_permissions',
  'manage_admin_permissions',
  'view_companies',
  'create_companies',
  'update_companies',
  'manage_company_status',
  'view_drivers',
  'review_drivers',
  'view_routes',
  'create_routes',
  'update_routes',
  'delete_routes',
  'view_notifications',
  'manage_notifications',
  'view_ratings',
  'view_reports',
  'view_reservations',
  'view_payments',
  'pay_drivers',
  'view_subscriptions',
  'manage_subscriptions',
  'view_settings',
  'update_settings',
  'manage_app_updates',
  'manage_admin_devices',
  'manage_dashboard_tasks',
  'manage_quick_access',
]
```

- [ ] **Step 2: Ejecutar la prueba y comprobar RED**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-staff-rbac-catalog.spec.ts --runInBand
```

Expected: FAIL porque `prisma/admin-staff-rbac.catalog.ts` no existe.

- [ ] **Step 3: Implementar catálogo y seed**

Cada módulo usa `upsert` por `StaffModule.key`. Cada permiso usa `upsert` por
`StaffPermission.key`, actualizando `name`, `description`, `category` y
`staffModuleId`. El seed busca el rol `Administrador`, falla con mensaje claro
si no existe y ejecuta:

```ts
await tx.stafRolePermission.createMany({
  data: permissionIds.map((staffPermissionId) => ({
    staffRoleId: administratorRole.id,
    staffPermissionId,
  })),
  skipDuplicates: true,
});
```

El script `seed:admin-staff-rbac` apunta exactamente a:

```json
"seed:admin-staff-rbac": "ts-node -r tsconfig-paths/register prisma/seed-admin-staff-rbac-permissions.ts"
```

- [ ] **Step 4: Ejecutar prueba, seed dos veces y auditoría**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-staff-rbac-catalog.spec.ts --runInBand
npm run seed:admin-staff-rbac
npm run seed:admin-staff-rbac
```

Expected: PASS y ambas ejecuciones del seed terminan sin duplicados.

---

### Task 2: Contexto administrativo seguro y guard de permisos

**Files:**
- Create: `src/presentation/rest/common/guards/admin/admin-auth-context.ts`
- Create: `src/presentation/rest/common/guards/admin/admin-permission.guard.ts`
- Modify: `src/presentation/rest/common/guards/admin/admin.guard.ts`
- Modify: `src/presentation/rest/common/decorators/admin/require-permission.decorator.ts`
- Modify: `src/common/decorators/current-admin.decorator.ts`
- Create: `src/admin-auth-guards.spec.ts`

**Interfaces:**
- Produces:

```ts
interface AdminAuthContext {
  id: string;
  role: { id: string; name: string };
  permissions: string[];
}
```

- Consume metadata `ADMIN_PERMISSION_KEY`.
- `AdminJwtGuard` adjunta `request.user: AdminAuthContext`.
- `AdminPermissionGuard` responde `403` si falta una clave.

- [ ] **Step 1: Escribir pruebas fallidas**

Cubrir JWT inválido, sesión ausente/revocada/expirada, cuenta inactiva, rol
ausente/inactivo, contexto correcto, permiso presente y permiso ausente. La
prueba de rol `Administrador` sin permiso debe producir `403` para demostrar que
no existe bypass.

- [ ] **Step 2: Ejecutar y comprobar RED**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-auth-guards.spec.ts --runInBand
```

Expected: FAIL por contexto incompleto y guard de permisos inexistente.

- [ ] **Step 3: Implementar guard y contexto**

La consulta de sesión selecciona:

```ts
account: {
  select: {
    id: true,
    status: true,
    staffUser: {
      select: {
        staffRole: {
          select: {
            id: true,
            name: true,
            isActive: true,
            permissions: {
              select: {
                staffPermission: { select: { key: true } },
              },
            },
          },
        },
      },
    },
  },
}
```

No incluir email, contraseña ni token en `request.user`.

- [ ] **Step 4: Ejecutar pruebas y build**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-auth-guards.spec.ts --runInBand
.\node_modules\.bin\nest.cmd build
```

Expected: PASS y exit code 0.

---

### Task 3: Cookie, check-session y logout idempotente

**Files:**
- Create: `src/config/auth/admin-session-cookie.config.ts`
- Modify: `src/presentation/rest/admin/auth/auth.admin.controller.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/auth/login-admin.repository.ts`
- Modify: `src/aplication/use-cases/admin/auth/login.admin.use-case.ts`
- Modify: `src/domain/repositories/auth/login.repository.ts`
- Create: `src/admin-session-controller.spec.ts`
- Modify: `src/auth-logins.spec.ts`

**Interfaces:**
- Produces `getAdminSessionCookieOptions(environment, maxAge?)`.
- `validateAdminToken` valida sesión, cuenta y rol.
- `logoutAdmin` es idempotente y devuelve `true`.
- Contrato canónico: `POST /auth/logout`.

- [ ] **Step 1: Escribir pruebas fallidas**

Cubrir opciones dev/prod, cookie host-only, `sameSite: 'lax'`, cuenta/rol
inactivos en `check-session`, logout activo, repetido y sin cookie, y
`clearCookie('access_token', matchingOptions)`.

- [ ] **Step 2: Ejecutar y comprobar RED**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-session-controller.spec.ts src/auth-logins.spec.ts --runInBand
```

Expected: FAIL por cookie fija, logout no idempotente y validación incompleta.

- [ ] **Step 3: Implementar contratos**

Login responde:

```json
{ "ok": true, "message": "Admin logged in" }
```

`check-session` responde `200 { ok: true }` o lanza `UnauthorizedException`
con un código estable. Logout siempre limpia solo `access_token`.

- [ ] **Step 4: Ejecutar pruebas y build**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-session-controller.spec.ts src/auth-logins.spec.ts --runInBand
.\node_modules\.bin\nest.cmd build
```

Expected: PASS y exit code 0.

---

### Task 4: Aplicar matriz de permisos a endpoints administrativos

**Files:**
- Modify: `src/presentation/rest/admin/admin/admin.controller.ts`
- Modify: `src/presentation/rest/admin/access/access.controller.ts`
- Modify: `src/presentation/rest/admin/bussubscriptionspanel/bus.subscriptions.panel.controller.ts`
- Modify: `src/presentation/rest/admin/company/company.controller.ts`
- Modify: `src/presentation/rest/admin/dashboard/dashboard.admin.controller.ts`
- Modify: `src/presentation/rest/admin/devices/admin.devices.controller.ts`
- Modify: `src/presentation/rest/admin/driver/driver.admin.controller.ts`
- Modify: `src/presentation/rest/admin/metricas/metricas.admin.controller.ts`
- Modify: `src/presentation/rest/admin/notificationadmin/notificationadmin.controller.ts`
- Modify: `src/presentation/rest/admin/panelbus-notifications/panelbus-notifications.controller.ts`
- Modify: `src/presentation/rest/admin/routes/routes.controller.ts`
- Modify: `src/presentation/rest/admin/user/user.admin.controller.ts`
- Create: `src/admin-endpoint-permissions.spec.ts`

**Interfaces:**
- Cada operación funcional usa
  `@UseGuards(AdminJwtGuard, AdminPermissionGuard)`.
- Cada operación usa `@RequirePermissionAdmin(key)`.
- Login, recuperación, check-session, logout y operaciones sobre el propio
  perfil quedan fuera de permisos funcionales, pero las operaciones personales
  autenticadas conservan `AdminJwtGuard`.

- [ ] **Step 1: Escribir prueba fallida de metadata**

La prueba inspecciona metadata real de los handlers y exige la matriz:

| Grupo | Lectura | Escritura |
|---|---|---|
| Dashboard | `view_dashboard`, `view_analytics` | `manage_dashboard_tasks`, `manage_quick_access` |
| Usuarios | `view_users` | `suspend_users`, `delete_users` |
| Administradores | `view_admin`, `view_permissions` | `add_admin`, `update_admin`, `manage_admin_permissions` |
| Empresas | `view_companies` | `create_companies`, `update_companies`, `manage_company_status` |
| Conductores | `view_drivers` | `review_drivers` |
| Rutas | `view_routes` | `create_routes`, `update_routes`, `delete_routes` |
| Notificaciones | `view_notifications` | `manage_notifications` |
| Calificaciones | `view_ratings` | — |
| Pagos | `view_payments` | `pay_drivers` |
| Suscripciones | `view_subscriptions` | `manage_subscriptions` |
| Configuración | `view_settings` | `update_settings`, `manage_app_updates`, `manage_admin_devices` |

- [ ] **Step 2: Ejecutar y comprobar RED**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-endpoint-permissions.spec.ts --runInBand
```

Expected: FAIL listando handlers sin metadata.

- [ ] **Step 3: Aplicar guards y retirar logs**

Los handlers `GET` usan la clave de lectura de su grupo. Los handlers `POST`,
`PUT`, `PATCH` y `DELETE` usan la clave de escritura específica de la tabla.
Las operaciones `me`, `me/avatar`, `reset/password`, `change-password` y
`validations/password` conservan únicamente `AdminJwtGuard`. Retirar
`console.log` de IDs, roles, DTOs y permisos.

- [ ] **Step 4: Ejecutar prueba, suite y build**

Run:

```powershell
.\node_modules\.bin\jest.cmd src/admin-endpoint-permissions.spec.ts --runInBand
.\node_modules\.bin\jest.cmd --runInBand
.\node_modules\.bin\nest.cmd build
```

Expected: todas las suites pasan.

---

### Task 5: Contrato frontend de sesión, acceso y errores HTTP

**Files (frontend):**
- Create: `src/features/auth/session/session.contract.ts`
- Create: `src/features/auth/session/session.contract.test.mjs`
- Modify: `package.json`
- Modify: `src/services/session.service.ts`
- Modify: `src/services/access.service.ts`
- Modify: `src/hooks/useAuthCheck.ts`
- Modify: `src/hooks/useAccess.ts`
- Modify: `src/services/axiosInstance.ts`
- Modify: `src/main.tsx`

**Interfaces:**
- Produces `AuthSessionState` que distingue `authenticated`,
  `unauthenticated` y `unavailable`.
- `401` invalida sesión; `403` conserva sesión.
- Exporta una instancia única de `queryClient`.

- [ ] **Step 1: Escribir pruebas fallidas**

Cubrir `200 ok`, `401`, `403`, error de red, y la decisión de habilitar acceso
solo después de sesión autenticada.

- [ ] **Step 2: Ejecutar y comprobar RED**

Run:

```powershell
npm test
```

Expected: FAIL porque el contrato de sesión no existe.

- [ ] **Step 3: Implementar servicios y queries**

`checkSession` no captura errores para convertirlos en `null`.
`useAccess` usa `enabled: isAuthenticated`. El interceptor no registra
respuestas sensibles y evita bucles sobre login/check-session.

El script de pruebas queda:

```json
"test": "node --experimental-strip-types --test src/features/auth/auth/service/auth.contract.test.mjs src/features/auth/session/session.contract.test.mjs"
```

- [ ] **Step 4: Ejecutar pruebas y TypeScript enfocado**

Run:

```powershell
npm test
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/main.tsx src/services/axiosInstance.ts src/services/session.service.ts src/services/access.service.ts src/hooks/useAuthCheck.ts src/hooks/useAccess.ts src/features/auth/session/session.contract.ts
```

Expected: PASS.

---

### Task 6: Rutas privadas, rutas por permiso y estados de acceso

**Files (frontend):**
- Create: `src/features/auth/access/AccessDenied.tsx`
- Modify: `src/App.tsx`
- Modify: `src/routers/PrivateRoute.tsx`
- Modify: `src/routers/PublicRoute.tsx`
- Modify: `src/routers/routes.tsx`
- Modify: `src/components/layouts/_aside.tsx`
- Extend: `src/features/auth/session/session.contract.test.mjs`

**Interfaces:**
- `PrivateRoute` envuelve una sola vez el layout.
- `PermissionRoute` distingue loading, error, `401`, `403` y permiso ausente.
- Cada `RouteItem`, incluido cada hijo, declara su propio
  `requiredPermissions`.

- [ ] **Step 1: Escribir pruebas fallidas de decisiones de acceso**

Cubrir permiso presente, ausente, lista vacía, error de carga y claves propias
de hijos.

- [ ] **Step 2: Ejecutar y comprobar RED**

Run: `npm test`

Expected: FAIL para estados no modelados.

- [ ] **Step 3: Implementar rutas y estados**

Eliminar `PrivateRoute` redundante dentro de cada hijo, presentar
`AccessDenied` para falta de permiso y asegurar que el menú use la misma
función pura de autorización.

- [ ] **Step 4: Ejecutar pruebas y TypeScript enfocado**

Run:

```powershell
npm test
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/App.tsx src/routers/PrivateRoute.tsx src/routers/PublicRoute.tsx src/routers/routes.tsx src/components/layouts/_aside.tsx src/features/auth/access/AccessDenied.tsx
```

Expected: PASS.

---

### Task 7: Logout frontend correcto

**Files (frontend):**
- Create: `src/features/auth/logout/logout.contract.ts`
- Extend: `src/features/auth/session/session.contract.test.mjs`
- Modify: `src/services/logout.service.ts`
- Modify: `src/components/layouts/UserMenu.tsx`
- Modify: `src/components/layouts/_layout.tsx`

**Interfaces:**
- `logoutservice()` llama `POST /auth/logout` sin body.
- En éxito o `401`, limpia caché privada y navega con `replace: true`.
- En error de red/`5xx`, conserva la vista y permite reintentar.

- [ ] **Step 1: Escribir prueba fallida de política logout**

Cubrir éxito, sesión ya inválida, error de red y error `5xx`.

- [ ] **Step 2: Ejecutar y comprobar RED**

Run: `npm test`

Expected: FAIL porque la política logout no existe.

- [ ] **Step 3: Implementar servicio y consumidores**

Esperar la promesa, evitar doble click durante carga, retirar logs y limpiar
queries privadas únicamente cuando el servidor confirme cierre o invalidez.

- [ ] **Step 4: Ejecutar pruebas y TypeScript enfocado**

Run:

```powershell
npm test
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/features/auth/logout/logout.contract.ts src/services/logout.service.ts src/components/layouts/UserMenu.tsx src/components/layouts/_layout.tsx
```

Expected: PASS.

---

### Task 8: Verificación integral y auditoría final

**Files:**
- No hay cambios planificados; un fallo devuelve la ejecución al task
  propietario del archivo.

- [ ] **Step 1: Backend completo**

```powershell
.\node_modules\.bin\jest.cmd --runInBand
.\node_modules\.bin\nest.cmd build
.\node_modules\.bin\prisma.cmd validate
.\node_modules\.bin\prisma.cmd migrate status
```

- [ ] **Step 2: Frontend completo**

```powershell
npm test
.\node_modules\.bin\vite.cmd build
```

Ejecutar también TypeScript enfocado del módulo. El build global
`npm run build` se registra por separado porque actualmente contiene errores
preexistentes en otros módulos.

- [ ] **Step 3: Auditorías**

Confirmar:

- Una sola sesión activa por cuenta.
- Rol `Administrador` con todas las relaciones del catálogo.
- Seed idempotente.
- Cero uso de `Permission` o `AdminAccess` en el RBAC nuevo.
- Cero endpoint administrativo funcional sin permiso declarado.
- Cero storage o logs de JWT, contraseña u OTP.
- Logout usa únicamente `/auth/logout`.

- [ ] **Step 4: Documentar evidencia**

Actualizar este plan marcando los pasos ejecutados y registrar cualquier fallo
preexistente que no pertenezca al módulo.
