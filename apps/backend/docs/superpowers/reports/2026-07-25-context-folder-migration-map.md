# Reporte de reorganización por contexto

## Línea base

- Repositorio Git: no disponible (`.git` no existe; solo `.git__`).
- `pnpm run build`: correcto antes de la migración.
- `pnpm test -- --runInBand`: 42 pruebas correctas antes de la migración.
- `pnpm exec tsc --noEmit --incremental false`: fallo preexistente en
  `test/app.e2e-spec.ts:20` por el import de `supertest`.

## Movimientos principales

### DTOs

| Origen | Destino contextual |
| --- | --- |
| `dtos/routes`, `company`, `NotificationAdmin` | `dtos/admin/**` |
| DTOs raíz de recuperación y validación | `dtos/admin/auth/**` |
| `dtos/account`, `chat`, `credits`, `driver`, `location` | `dtos/app/**` |
| `dtos/notification`, `payments`, `reservation`, `trip`, `user` | `dtos/app/**` |
| DTO raíz de registro | `dtos/app/auth/register.dto.ts` |
| `dtos/CashRegister`, `CompanyPaymentGateway`, `DashaboardBus` | `dtos/panelbus/**` |
| `dtos/Facturacion`, `facturadorprovisor`, `layout` | `dtos/panelbus/**` |

También se movieron individualmente los DTOs de contexto exclusivo dentro de
`CompanyTenant`, `BusSubscriptionsPanel` y `devices`.

Todos los archivos TypeScript ubicados dentro de `dtos/admin`, `dtos/app` y
`dtos/panelbus` terminan ahora en `.dto.ts`. Se corrigieron nombres de archivo
como `validateCode.dto.ts`, `chofer.dt.ts`, `CreatePaymentGatewayConfigDto.ts`,
`md.intercafe.ts` y archivos que terminaban incorrectamente en `.use-case.ts`.

No se modificaron nombres de propiedades, tipos, valores predeterminados,
decoradores, opcionalidad, nulabilidad, herencia, constructores ni métodos de
las clases DTO. Los cambios en DTOs se limitaron a movimientos, nombres de
archivo y un import relativo requerido por el renombre de otro DTO.

### Interfaces y casos de uso

| Origen | Destino |
| --- | --- |
| Interfaces de chat, driver, payments, reservation, trips y user | `interfaces/app/**` |
| Interfaz de company | `interfaces/admin/company/**` |
| Registro de cuenta de conductor | `use-cases/app/auth/**` |
| Reservas | `use-cases/app/reservations/**` |
| Facturador provisor | `use-cases/panelbus/facturador-provisor/**` |
| Caso de uso de notificaciones que estaba bajo DTOs | `use-cases/panelbus/notifications/**` |

`interfaces/panelbus` incluye un README que explica que los contratos
compartidos permanecen neutrales hasta definir `shared`.

### Contratos de repositorio

| Contexto | Grupos movidos |
| --- | --- |
| `admin` | company, notification-admin, routes, auth exclusivo |
| `app` | account, chat, credits, driver, location, notification, payments, reservations, score, trip, user, vehicle, devices y auth exclusivo |
| `panelbus` | dashboard-bus, notifications-company-tenant y contratos exclusivos de company-tenant |

### Implementaciones Prisma

Las implementaciones exclusivas se movieron a rutas equivalentes bajo
`prisma/admin`, `prisma/app` y `prisma/panelbus`. Se mantuvieron los mismos
exports, providers, tokens, constructores y consultas.

La carpeta incorrecta `prisma/app/auth__` se consolidó en
`prisma/app/auth`. Las implementaciones admin y app del login continúan usando
el contrato neutral `domain/repositories/auth/login.repository.ts`.

## Elementos mantenidos neutrales

- `dtos/CompanyTenant`: DTOs usados por app y panelbus o admin y panelbus.
- `dtos/BusSubscriptionsPanel/SubscriptionPlanBusesDto.ts`: usado por más de
  un contexto.
- `dtos/devices/tokenFcmDto.ts`: usado por admin, app y panelbus.
- `interfaces/BusSubscriptionsPanel`: compartida.
- `domain/repositories/auth/login.repository.ts`: contrato compartido.
- Contratos y Prisma de `BusSubscriptionsPanel`: consumidos por varios
  contextos.
- Contratos e implementaciones restantes de `CompanyTenant`: compartidos.
- `prisma/selects`: auxiliares neutrales.
- `sunat`, `drivers`, `common`, `public` y `shared`: fuera del alcance actual.

No se duplicó ninguno de estos elementos.

## Verificación final

- `pnpm run build`: correcto.
- `pnpm test -- --runInBand`: 4 suites, 47 pruebas correctas.
- `src/context-folder-structure.spec.ts`: 5 capas correctas; cada una expone
  `admin`, `app` y `panelbus`.
- Búsqueda de imports activos hacia rutas antiguas: cero resultados.
- Archivos TypeScript de DTO contextuales sin sufijo `.dto.ts`: cero.
- `pnpm exec tsc --noEmit --incremental false`: conserva únicamente el fallo
  preexistente de `test/app.e2e-spec.ts:20`.
- ESLint sin `--fix`: 499 archivos con hallazgos, 17 943 errores y 275
  advertencias preexistentes. No se aplicó reparación automática para evitar
  cambios fuera de alcance.
- Commit: no creado porque el directorio no contiene un repositorio Git activo.
