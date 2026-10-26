# Task 6 — Revisión independiente

## Veredictos

- **Especificación:** ✅
- **Calidad:** Findings

## Hallazgos

### [Medium] La prueba de wiring puede quedar verde aunque el módulo deje de estar en `imports`

**Referencias:**

- `src/admin-staff-module-boundaries.spec.ts:34-39`
- `src/presentation/rest/admin/admin.module.ts:17-40`

La implementación actual sí conecta correctamente
`AdminStaffManagementModule`: lo importa y lo incluye tanto en `imports` como
en `exports`. Sin embargo, la expectativa de `imports` usa
`[\s\S]*` hasta cualquier `]` posterior. Por ello puede atravesar el cierre del
array `imports` y encontrar `AdminStaffManagementModule` únicamente dentro de
`exports`; si alguien retirara el módulo de `imports` pero lo dejara exportado,
esta prueba seguiría pasando aunque el wiring ya no fuera válido.

La expresión debe limitar la búsqueda al array correspondiente, por ejemplo
con una clase que no acepte `]`, o la prueba debe inspeccionar los metadatos de
Nest. La misma delimitación explícita conviene para `exports`.

Además, la comprobación de métodos del controlador en
`src/admin-staff-module-boundaries.spec.ts:46-47` busca cualquier llamada
`create(...)` o `permissions(...)`, no específicamente las declaraciones de
los handlers heredados. Esto puede producir falsos positivos si un handler no
migrado delega legítimamente en un método con uno de esos nombres. El patrón
debería restringirse a declaraciones de método, como ya se hace con `async` en
la prueba del caso de uso y repositorio.

### [Low] El retiro del handler duplicado dejó imports sin uso en el dashboard

**Referencias:**

- `src/presentation/rest/admin/dashboard/dashboard.admin.controller.ts:8`
- `src/presentation/rest/admin/dashboard/dashboard.admin.controller.ts:16`

`UseGuards` y `AdminJwtGuard` ya no tienen ningún uso en
`DashboardAdminController`. Eran dependencias del handler retirado y deben
eliminarse junto con él para completar la limpieza de lógica mezclada. El
build declarado puede seguir verde porque el proyecto no habilita
`noUnusedLocals`, pero los imports quedan como residuo engañoso.

## Conformidad revisada

| Requisito | Evidencia |
| --- | --- |
| Wiring del módulo nuevo. | `src/presentation/rest/admin/admin.module.ts:15,28,40` importa, registra y exporta `AdminStaffManagementModule`. El módulo concreto declara controlador, caso de uso y repositorio en `src/presentation/rest/admin/staff-administrators/admin-staff-management.module.ts:6-12`; el caso de uso inyecta el proveedor concreto declarado, que no tiene dependencias de constructor. |
| Retiro de rutas y métodos heredados. | El controlador general ya solo conserva perfil propio, contraseña, empresa, pagos, radio y ratings (`src/presentation/rest/admin/admin/admin.controller.ts:35-225`). El caso de uso y repositorio generales tampoco declaran los siete métodos migrados, y el contrato general ya no exige `findAll` (`src/domain/repositories/admin/admin/admin.repository.ts:1-2`). |
| Aislamiento de persistencia. | El repositorio general no conserva consultas de permisos/roles migradas; el repositorio Staff usa `StaffAccount`, `StaffUser`, `StaffRole`, `StaffPermission`, `StaffModule`, `StafRolePermission` y `AdminSession`, sin acceso a las tablas administrativas antiguas. |
| Metadata RBAC completa. | Los once handlers nuevos figuran con los permisos requeridos en `src/admin-endpoint-permissions.spec.ts:55-69`, concordantes con los decoradores del controlador Staff en `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts:30-99`. Las entradas migradas ya no aparecen bajo `AdminController` ni dashboard. |
| Duplicado de dashboard frente a usuarios normales. | El dashboard ya no declara `GET /admin/user/all` ni `findAll` (`src/presentation/rest/admin/dashboard/dashboard.admin.controller.ts:39-180`). La ruta distinta de usuarios normales permanece en `@Controller('user')` + `@Get('all')` y sigue delegando a `UserUseCase.findAll` (`src/presentation/rest/app/user/user.controller.ts:26,33-38`); su caso de uso y contrato permanecen en `src/aplication/use-cases/app/user/user.use-case.ts:25-26` y `src/domain/repositories/app/user/user.repository.ts:4-5`. Por tanto, el retiro adicional es el duplicado administrativo y no elimina `/user/all`. |
| Alcance. | En los archivos revisados no aparecen cambios de schema, instalaciones, frontend ni logs sensibles. Sin diff Git, la ausencia histórica de otros cambios se acepta de acuerdo con el paquete y el reporte. |

## Evaluación de evidencia

Se revisaron íntegramente `task-6-brief.md`, `task-6-report.md`,
`task-6-review-package.md`, todos los archivos nombrados, los consumidores
residuales informados y el wiring completo del módulo nuevo. No se relanzaron
pruebas, build, lint ni formato por instrucción expresa. La evidencia RED,
GREEN, 14/14 suites, 173/173 pruebas y build exitoso se acepta como evidencia
declarada del reporte.

No se encontraron regresiones funcionales Critical/High en la integración ni
en la separación de rutas. La especificación implementada es conforme, pero
la calidad requiere corregir la falsa garantía de wiring de la prueba de
límites y retirar los imports residuales.
