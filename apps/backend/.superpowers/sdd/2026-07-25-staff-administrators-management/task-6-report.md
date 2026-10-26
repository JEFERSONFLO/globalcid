# Task 6 — Integración del módulo y retiro de lógica mezclada

Fecha: 2026-07-25

## Estado

Implementación completada y verificada.

`AdminStaffManagementModule` queda importado y exportado por `AdminModule`.
El módulo general ya no publica ni implementa las operaciones de listado,
creación y permisos de administradores que ahora pertenecen al módulo Staff.

## Cambios realizados

### Integración

- `src/presentation/rest/admin/admin.module.ts`
  - importa `AdminStaffManagementModule`;
  - lo incorpora a `imports`;
  - lo incorpora a `exports`.

### Retiro de handlers y contratos heredados

- `src/presentation/rest/admin/admin/admin.controller.ts`
  - retiró `GET all` / `findAll`;
  - retiró `POST create/admin` / `create`;
  - retiró `GET permissions/:permission` / `permissionsAdmin`;
  - retiró `GET permissions` / `permissionsAll`;
  - retiró `POST assign/permissions` / `assignpermissions`;
  - retiró `POST assign/permissions/delete` / `removePermission`;
  - retiró `POST admins/permissions` / `permissions`;
  - eliminó únicamente los imports que quedaron sin uso por ese retiro.

- `src/aplication/use-cases/admin/admin/admin.use-case.ts`
  - retiró los siete métodos delegadores equivalentes;
  - eliminó los DTO imports que ya no eran necesarios.

- `src/infrastructure/persistence/prisma/admin/admin/admin.repository.ts`
  - retiró listado, creación, verificación/consulta y asignación/retiro de
    permisos de administradores Staff;
  - eliminó los imports usados exclusivamente por esos métodos;
  - conserva perfil propio, contraseña, rutas, dashboard, empresas, pagos,
    radio y ratings.

### Contratos residuales encontrados durante GREEN

La compilación de la prueba de metadata reveló dos consumidores residuales del
mismo listado migrado:

- `src/domain/repositories/admin/admin/admin.repository.ts` aún exigía
  `findAll` en la interfaz general. Se retiró esa firma.
- `src/presentation/rest/admin/dashboard/dashboard.admin.controller.ts`
  todavía exponía el duplicado `GET /admin/user/all` y llamaba al
  `AdminUseCase.findAll` eliminado. Se retiró solamente ese handler. Las demás
  rutas y comportamientos del dashboard no se modificaron.

Estos retiros son parte de la misma operación Staff migrada; no se alteraron
controladores ni repositorios de usuarios normales.

### Metadata RBAC

`src/admin-endpoint-permissions.spec.ts` ahora inspecciona:

| Handler Staff | Permiso |
| --- | --- |
| `list` | `view_admin` |
| `findOne` | `view_admin` |
| `listRoles` | `view_admin` |
| `create` | `add_admin` |
| `update` | `update_admin` |
| `changeRole` | `change_admin_role` |
| `suspend` | `suspend_admin` |
| `delete` | `delete_admin` |
| `reactivate` | `reactivate_admin` |
| `getRolePermissions` | `view_permissions` |
| `replaceRolePermissions` | `manage_admin_permissions` |

Se retiraron de la matriz los handlers heredados de `AdminController` y el
listado duplicado del dashboard.

## Evidencia TDD

### RED inicial

Comando:

```powershell
npm test -- --runInBand src/admin-staff-module-boundaries.spec.ts
```

Resultado:

- 1 suite fallida;
- 3 pruebas fallidas y 1 aprobada;
- los fallos correspondieron a módulo Staff no conectado, rutas heredadas
  presentes y métodos/lógica Staff aún alojados en capas generales.

### GREEN de límites

El mismo comando terminó con:

- 1 suite aprobada;
- 4 pruebas aprobadas.

### RED adicional de contrato

La prueba de metadata detectó:

```text
TS2420: PrismaAdminRepository incorrectly implements interface AdminRepository.
Property 'findAll' is missing.
```

Se añadió primero una expectativa de límites sobre la interfaz general; falló
con 1 prueba fallida y 3 aprobadas. Después se retiró la firma obsoleta.

El siguiente intento detectó:

```text
TS2339: Property 'findAll' does not exist on type 'AdminUseCase'.
```

La causa fue `DashboardAdminController.findAll`, que registraba el mismo
`GET /admin/user/all`. Se añadió primero la expectativa de ausencia y se
observó el RED; luego se retiró exclusivamente ese handler.

## Verificación final

### Límites

```powershell
npm test -- --runInBand src/admin-staff-module-boundaries.spec.ts
```

Resultado: 1 suite aprobada, 4/4 pruebas aprobadas.

### Metadata

```powershell
npm test -- --runInBand src/admin-endpoint-permissions.spec.ts
```

Resultado: 1 suite aprobada, 63/63 pruebas aprobadas.

### Backend completo

```powershell
npm test -- --runInBand
```

Resultado: 14/14 suites aprobadas, 173/173 pruebas aprobadas, 0 snapshots.

### Build

```powershell
npm run build
```

Resultado: `nest build` finalizó con código 0.

## Restricciones y observaciones

- No se modificó Prisma schema ni se ejecutaron migraciones.
- No se instalaron ni actualizaron dependencias.
- No se tocaron archivos frontend.
- No se añadieron logs ni datos sensibles.
- No se modificaron controladores o repositorios de usuarios normales.
- No se creó commit.
- El workspace expone `.git__` en lugar de metadata Git operativa, por lo que
  `git status` no estuvo disponible durante esta tarea.
- Clientes que aún consuman las rutas heredadas deben migrar al contrato
  `/admin/staff-administrators`; ese trabajo corresponde a la siguiente tarea
  frontend.

## Fix round 1

### Hallazgo atendido

El test inicial de límites comprobaba `imports` y `exports` mediante expresiones
regulares sobre todo el archivo. Al permitir que `[\s\S]*` cruzara de una
propiedad a otra, podía aprobar si `AdminStaffManagementModule` aparecía
solamente en `exports`. Las expresiones agrupadas para nombres de handlers
tampoco demostraban la ausencia exacta de cada miembro.

### Corrección

- `src/admin-staff-module-boundaries.spec.ts`
  - ahora obtiene `imports` y `exports` mediante
    `Reflect.getMetadata(MODULE_METADATA.*, AdminModule)`;
  - exige membresía real de la clase `AdminStaffManagementModule` en ambas
    listas;
  - comprueba por separado cada uno de los siete handlers migrados mediante
    membresía exacta del prototipo;
  - obtiene las rutas registradas desde `PATH_METADATA` y comprueba cada ruta
    heredada por su valor exacto;
  - comprueba de forma exacta el handler y la ruta duplicados del dashboard;
  - verifica los métodos migrados en los prototipos reales de `AdminUseCase` y
    `PrismaAdminRepository`;
  - conserva checks textuales únicamente para delegates Prisma prohibidos, con
    patrones delimitados.

- `src/presentation/rest/admin/dashboard/dashboard.admin.controller.ts`
  - eliminó los imports sin uso `UseGuards` y `AdminJwtGuard`.

### Prueba de mutación

Como el módulo ya estaba correctamente integrado, se validó la capacidad de
fallo del test con una mutación temporal:

1. se retiró `AdminStaffManagementModule` únicamente de `imports`, dejándolo en
   `exports`;
2. el boundary falló específicamente en
   `expect(imports).toContain(AdminStaffManagementModule)`;
3. se restauró inmediatamente la membresía de `imports`;
4. el boundary volvió a aprobar 26/26 pruebas.

Esto demuestra que el caso señalado por el review ya no puede producir un
falso GREEN.

### Verificación de Fix round 1

```powershell
npm test -- --runInBand src/admin-staff-module-boundaries.spec.ts
```

Resultado final: 1 suite aprobada, 26/26 pruebas aprobadas.

```powershell
npm test -- --runInBand src/admin-endpoint-permissions.spec.ts
```

Resultado final: 1 suite aprobada, 63/63 pruebas aprobadas.

```powershell
npm test -- --runInBand
```

Resultado final: 14/14 suites aprobadas, 195/195 pruebas aprobadas.

```powershell
npm run build
```

Resultado final: `nest build` terminó con código 0.
