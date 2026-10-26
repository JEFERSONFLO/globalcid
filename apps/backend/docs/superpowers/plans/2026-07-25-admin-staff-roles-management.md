# Admin Staff Roles Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar de extremo a extremo la gestión segura de roles y permisos Staff, incluido el traspaso con OTP del único rol maestro `Administrador`.

**Architecture:** NestJS expondrá un módulo aislado bajo `/admin/staff-roles`, con DTO, caso de uso, repositorio Prisma y controller propios. React reemplazará la página simulada por contratos tipados, TanStack Query y componentes que reutilizan el diseño existente del panel. El catálogo, la autorización y todas las escrituras usarán únicamente los modelos Staff existentes.

**Tech Stack:** NestJS, TypeScript, Prisma, Jest, class-validator, bcrypt, JWT, Nodemailer existente, React, React Router, TanStack Query, Axios, Material UI, Lucide y pruebas Node `.test.mjs`.

## Global Constraints

- No modificar `prisma/schema.prisma`.
- No crear migraciones.
- No instalar dependencias automáticamente.
- No utilizar subagentes durante la implementación.
- No usar `Permission`, `AdminAccess` ni modelos de roles de empresas.
- Preservar todos los cambios preexistentes en backend y frontend.
- `Administrador` será el único rol maestro y solo podrá pertenecer a una cuenta.
- `Suspendido` seguirá siendo un rol técnico activo sin permisos.
- No habrá eliminación física de roles.
- Un rol con usuarios asignados no podrá desactivarse.
- Los cambios de permisos revocarán las sesiones de todas las cuentas afectadas.
- La transferencia maestra exigirá contraseña, OTP y revocará las sesiones de ambas cuentas.
- La interfaz conservará `HeaderSection`, `FilterPanel`, `DataTable`, paginación, diálogos MUI y `SnackbarUI`.
- Git no está disponible actualmente. Los pasos de commit se ejecutarán únicamente si se restaura metadata Git válida; de lo contrario se registrará el checkpoint sin alterar archivos.

## File Structure

### Backend

- `prisma/admin-staff-rbac.catalog.ts`: declarar los seis permisos del módulo.
- `prisma/seed-admin-staff-rbac-permissions.ts`: normalizar roles protegidos y asignar todo el catálogo a `Administrador`.
- `src/aplication/dtos/admin/staff-roles/staff-role.dto.ts`: filtros, escrituras y respuestas de roles.
- `src/aplication/dtos/admin/staff-roles/master-transfer.dto.ts`: solicitud y confirmación de transferencia.
- `src/domain/repositories/admin/staff-roles/staff-roles.repository.ts`: interfaz estable del módulo.
- `src/aplication/use-cases/admin/staff-roles/staff-roles.use-case.ts`: orquestación sin acceso directo a Prisma.
- `src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository.ts`: consultas, transacciones e invariantes.
- `src/presentation/rest/admin/staff-roles/staff-roles.controller.ts`: API y metadata de permisos.
- `src/presentation/rest/admin/staff-roles/admin-staff-roles.module.ts`: wiring NestJS.
- `src/presentation/rest/admin/admin.module.ts`: integración del módulo.
- `src/presentation/rest/admin/access/access.controller.ts`: retirar rutas Staff heredadas sustituidas.
- `src/admin-staff-roles-*.spec.ts`: pruebas enfocadas por responsabilidad.

### Frontend

- `src/features/roles/staff/contracts/staff-roles.contract.ts`: tipos, filtros, payloads y reglas puras.
- `src/features/roles/staff/contracts/staff-roles.contract.test.mjs`: contratos y reglas.
- `src/features/roles/staff/services/staff-roles.service.ts`: única superficie Axios.
- `src/features/roles/staff/hooks/useStaffRoles.ts`: queries, mutaciones e invalidaciones.
- `src/features/roles/staff/components/StaffRoleFormDialog.tsx`: crear/editar.
- `src/features/roles/staff/components/StaffRolePermissionsDialog.tsx`: permisos agrupados.
- `src/features/roles/staff/components/StaffRoleStatusDialog.tsx`: activar/desactivar.
- `src/features/roles/staff/components/MasterRoleTransferDialog.tsx`: contraseña y OTP.
- `src/features/roles/pages/RolesPage.tsx`: página real y composición visual.
- `src/routers/routes.tsx`: ruta y navegación por `view_roles`.
- `src/services/queryClient.ts`: claves privadas del módulo y limpieza tras transferencia.

---

### Task 1: Catálogo Staff y protección de roles técnicos

**Files:**
- Modify: `prisma/admin-staff-rbac.catalog.ts`
- Modify: `prisma/seed-admin-staff-rbac-permissions.ts`
- Modify: `src/admin-staff-rbac-catalog.spec.ts`
- Create: `src/admin-staff-roles-protection.spec.ts`

**Interfaces:**
- Produces: claves `view_roles`, `create_roles`, `update_roles`, `manage_role_permissions`, `toggle_roles`, `transfer_master_role`.
- Produces: `normalizeProtectedStaffRoles(tx): Promise<void>` dentro del seed.
- Consumes: modelos existentes `StaffRole`, `StaffPermission`, `StaffModule` y `StafRolePermission`.

- [ ] **Step 1: Escribir pruebas fallidas del catálogo**

Añadir expectativas explícitas:

```ts
const rolePermissions = [
  'view_roles',
  'create_roles',
  'update_roles',
  'manage_role_permissions',
  'toggle_roles',
  'transfer_master_role',
];

expect(catalogPermissions).toEqual(
  expect.arrayContaining(rolePermissions),
);
expect(new Set(catalogPermissions).size).toBe(catalogPermissions.length);
```

Probar además que el seed:

```ts
expect(deleteMany).toHaveBeenCalledWith({
  where: { staffRoleId: suspendedRoleId },
});
expect(administratorPermissionIds).toHaveLength(allCatalogPermissionIds.length);
```

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts src/admin-staff-roles-protection.spec.ts
```

Expected: FAIL porque las seis claves todavía no existen.

- [ ] **Step 3: Añadir las entradas al catálogo**

Usar el módulo Staff `admins` ya existente y declarar nombres y descripciones estables:

```ts
{
  key: 'view_roles',
  name: 'Ver roles Staff',
  description: 'Consulta roles administrativos y su catálogo de permisos.',
  category: 'READ',
},
{
  key: 'transfer_master_role',
  name: 'Transferir administración maestra',
  description: 'Inicia y confirma el traspaso del único rol Administrador.',
  category: 'UPDATE',
},
```

Declarar de igual forma las otras cuatro claves, usando categorías coherentes
con el enum existente.

- [ ] **Step 4: Normalizar roles protegidos en el seed**

Mantener `Suspendido` activo y sin permisos. Mantener `Administrador` activo y
reemplazar sus relaciones por todo el catálogo:

```ts
await tx.staffRole.update({
  where: { id: administratorRole.id },
  data: { isActive: true },
});
await tx.stafRolePermission.deleteMany({
  where: { staffRoleId: administratorRole.id },
});
await tx.stafRolePermission.createMany({
  data: permissionIds.map((staffPermissionId) => ({
    staffRoleId: administratorRole.id,
    staffPermissionId,
  })),
  skipDuplicates: true,
});
```

- [ ] **Step 5: Ejecutar GREEN y seed idempotente**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-rbac-catalog.spec.ts src/admin-staff-roles-protection.spec.ts
pnpm exec ts-node prisma/seed-admin-staff-rbac-permissions.ts
pnpm exec ts-node prisma/seed-admin-staff-rbac-permissions.ts
```

Expected: pruebas PASS y ambas ejecuciones del seed terminan correctamente con
45 permisos totales si el catálogo previo permanece en 39.

- [ ] **Step 6: Checkpoint Git condicionado**

Si `git status --short` funciona:

```powershell
git add prisma/admin-staff-rbac.catalog.ts prisma/seed-admin-staff-rbac-permissions.ts src/admin-staff-rbac-catalog.spec.ts src/admin-staff-roles-protection.spec.ts
git commit -m "feat: add staff roles permission catalog"
```

Si Git continúa indisponible, registrar “Task 1 checkpoint complete; no commit
available”.

---

### Task 2: Contratos, consultas y módulo backend

**Files:**
- Create: `src/aplication/dtos/admin/staff-roles/staff-role.dto.ts`
- Create: `src/domain/repositories/admin/staff-roles/staff-roles.repository.ts`
- Create: `src/aplication/use-cases/admin/staff-roles/staff-roles.use-case.ts`
- Create: `src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository.ts`
- Create: `src/presentation/rest/admin/staff-roles/staff-roles.controller.ts`
- Create: `src/presentation/rest/admin/staff-roles/admin-staff-roles.module.ts`
- Create: `src/admin-staff-roles-query.spec.ts`

**Interfaces:**
- Produces:

```ts
type StaffRoleStatusFilter = 'active' | 'inactive';

interface StaffRoleSummary {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isProtected: boolean;
  permissionCount: number;
  userCount: number;
  updatedAt: string;
}

interface StaffRolesPage {
  items: StaffRoleSummary[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  totals: { active: number; inactive: number; custom: number; assignedUsers: number };
}
```

- Produces repositorio:

```ts
abstract class StaffRolesRepository {
  abstract list(query: ListStaffRolesQueryDto): Promise<StaffRolesPage>;
  abstract findOne(id: string): Promise<StaffRoleDetail>;
  abstract permissionCatalog(): Promise<StaffPermissionModule[]>;
}
```

- [ ] **Step 1: Escribir pruebas fallidas de DTO y consulta**

Cubrir:

```ts
expect(validate({ page: 0 })).toContainEqual(
  expect.objectContaining({ property: 'page' }),
);
expect(validate({ limit: 101 })).toContainEqual(
  expect.objectContaining({ property: 'limit' }),
);
expect(validate({ status: 'deleted' })).toContainEqual(
  expect.objectContaining({ property: 'status' }),
);
```

En el repositorio simulado comprobar:

```ts
expect(result.items[0]).toMatchObject({
  name: 'Operaciones',
  isProtected: false,
  permissionCount: 4,
  userCount: 2,
});
expect(result.pagination).toEqual({
  page: 1,
  limit: 10,
  total: 1,
  totalPages: 1,
});
```

Probar que `Administrador` y `Suspendido` retornan `isProtected: true`.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-roles-query.spec.ts
```

Expected: FAIL por módulos y contratos inexistentes.

- [ ] **Step 3: Implementar DTO**

Definir transformaciones numéricas y validación:

```ts
export class ListStaffRolesQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(['active', 'inactive'])
  status?: StaffRoleStatusFilter;
}
```

- [ ] **Step 4: Implementar consultas Prisma**

Construir `where` solo con filtros permitidos, usar `skip/take`, `_count` y
consultas agregadas dentro de `$transaction`. No devolver objetos Prisma:

```ts
const isProtected =
  role.name === 'Administrador' || role.name === 'Suspendido';
return {
  id: role.id,
  name: role.name,
  description: role.description,
  isActive: role.isActive,
  isProtected,
  permissionCount: role._count.permissions,
  userCount: role._count.users,
  updatedAt: role.updatedAt.toISOString(),
};
```

El catálogo se ordenará por módulo y permiso y marcará permisos asignados solo
en el detalle de un rol.

- [ ] **Step 5: Implementar caso de uso, controller y módulo**

Controller:

```ts
@ApiTags('Panel - Admin - Staff Roles')
@Controller('admin/staff-roles')
export class StaffRolesController {
  constructor(private readonly useCase: StaffRolesUseCase) {}

  @AdminAuthorized('view_roles')
  @Get()
  list(@Query() query: ListStaffRolesQueryDto) {
    return this.useCase.list(query);
  }

  @AdminAuthorized('view_roles')
  @Get('permissions/catalog')
  permissionCatalog() {
    return this.useCase.permissionCatalog();
  }

  @AdminAuthorized('view_roles')
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.useCase.findOne(id);
  }
}
```

Mantener rutas literales antes de `:id`.

- [ ] **Step 6: Ejecutar GREEN y build**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-roles-query.spec.ts
pnpm run build
```

Expected: PASS.

- [ ] **Step 7: Checkpoint Git condicionado**

Si Git funciona, commit:

```powershell
git add src/aplication/dtos/admin/staff-roles src/domain/repositories/admin/staff-roles src/aplication/use-cases/admin/staff-roles src/infrastructure/persistence/prisma/admin/staff-roles src/presentation/rest/admin/staff-roles src/admin-staff-roles-query.spec.ts
git commit -m "feat: add staff roles query module"
```

---

### Task 3: Creación, edición, activación y desactivación

**Files:**
- Modify: `src/aplication/dtos/admin/staff-roles/staff-role.dto.ts`
- Modify: `src/domain/repositories/admin/staff-roles/staff-roles.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-roles/staff-roles.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository.ts`
- Modify: `src/presentation/rest/admin/staff-roles/staff-roles.controller.ts`
- Create: `src/admin-staff-roles-write.spec.ts`

**Interfaces:**
- Produces:

```ts
interface CreateStaffRoleDto {
  name: string;
  description?: string;
  permissionIds: string[];
}

interface UpdateStaffRoleDto {
  name?: string;
  description?: string | null;
}
```

- Produces repository methods:

```ts
create(dto: CreateStaffRoleDto): Promise<StaffRoleDetail>;
update(id: string, dto: UpdateStaffRoleDto): Promise<StaffRoleDetail>;
activate(id: string): Promise<StaffRoleDetail>;
deactivate(id: string): Promise<StaffRoleDetail>;
```

- [ ] **Step 1: Escribir pruebas fallidas de invariantes**

Casos obligatorios:

```ts
it.each(['Administrador', ' administrador ', 'SUSPENDIDO'])(
  'rechaza el nombre protegido %s',
  async (name) => {
    await expect(repository.create({ name, permissionIds: [] }))
      .rejects.toMatchObject({ response: { code: 'PROTECTED_ROLE_NAME' } });
  },
);
```

También probar:

- nombre duplicado traducido desde Prisma `P2002`;
- permiso inexistente;
- edición de rol protegido;
- desactivación con `userCount > 0`;
- activación/desactivación idempotente con error estable;
- `updateMany` devuelve `count: 0` ante carrera y produce
  `ROLE_STATE_CONFLICT`.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-roles-write.spec.ts
```

Expected: FAIL por métodos inexistentes.

- [ ] **Step 3: Implementar normalización y DTO**

Usar:

```ts
export const normalizeRoleName = (value: string) =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('es');

export const isProtectedRoleName = (value: string) =>
  ['administrador', 'suspendido'].includes(normalizeRoleName(value));
```

DTO:

```ts
@Transform(({ value }) => String(value).trim().replace(/\s+/g, ' '))
@IsString()
@MinLength(2)
@MaxLength(60)
name!: string;
```

Rechazar `null` donde el contrato no lo permita.

- [ ] **Step 4: Implementar escrituras transaccionales**

Creación:

```ts
return prisma.$transaction(async (tx) => {
  await this.assertPermissionIds(tx, dto.permissionIds);
  const role = await tx.staffRole.create({
    data: {
      name: dto.name,
      description: dto.description,
      permissions: {
        createMany: {
          data: dto.permissionIds.map((staffPermissionId) => ({
            staffPermissionId,
          })),
        },
      },
    },
  });
  return this.findOneWithClient(tx, role.id);
});
```

Desactivación debe contar usuarios dentro de la transacción y ejecutar una
actualización condicional:

```ts
const result = await tx.staffRole.updateMany({
  where: { id, isActive: true, users: { none: {} } },
  data: { isActive: false },
});
if (result.count !== 1) {
  throw roleStateConflict();
}
```

- [ ] **Step 5: Exponer endpoints**

```ts
@AdminAuthorized('create_roles')
@Post()
create(@Body() dto: CreateStaffRoleDto) {}

@AdminAuthorized('update_roles')
@Patch(':id')
update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStaffRoleDto) {}

@AdminAuthorized('toggle_roles')
@Post(':id/activate')
activate(@Param('id', ParseUUIDPipe) id: string) {}

@AdminAuthorized('toggle_roles')
@Post(':id/deactivate')
deactivate(@Param('id', ParseUUIDPipe) id: string) {}
```

- [ ] **Step 6: Ejecutar GREEN, regresiones y build**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-roles-write.spec.ts src/admin-staff-administrators-write.spec.ts
pnpm run build
```

Expected: PASS.

- [ ] **Step 7: Checkpoint Git condicionado**

Commit si Git funciona:

```powershell
git add src/aplication/dtos/admin/staff-roles src/domain/repositories/admin/staff-roles src/aplication/use-cases/admin/staff-roles src/infrastructure/persistence/prisma/admin/staff-roles src/presentation/rest/admin/staff-roles src/admin-staff-roles-write.spec.ts
git commit -m "feat: manage custom staff roles"
```

---

### Task 4: Reemplazo de permisos y revocación de sesiones

**Files:**
- Modify: `src/aplication/dtos/admin/staff-roles/staff-role.dto.ts`
- Modify: `src/domain/repositories/admin/staff-roles/staff-roles.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-roles/staff-roles.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository.ts`
- Modify: `src/presentation/rest/admin/staff-roles/staff-roles.controller.ts`
- Create: `src/admin-staff-roles-permissions.spec.ts`

**Interfaces:**
- Produces:

```ts
class ReplaceStaffRolePermissionsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}

interface ReplacePermissionsResult {
  role: StaffRoleDetail;
  revokedSessions: number;
  affectedAccounts: number;
}
```

- [ ] **Step 1: Escribir prueba fallida**

La prueba debe verificar una sola transacción:

```ts
expect(calls).toEqual([
  'load-role',
  'validate-permissions',
  'delete-relations',
  'create-relations',
  'revoke-sessions',
  'load-result',
]);
expect(updateMany).toHaveBeenCalledWith({
  where: {
    isActive: true,
    account: { staffUser: { is: { staffRoleId: roleId } } },
  },
  data: { isActive: false },
});
```

Rechazar `Administrador`, `Suspendido`, IDs repetidos e inexistentes.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-roles-permissions.spec.ts
```

Expected: FAIL.

- [ ] **Step 3: Implementar reemplazo atómico**

```ts
await tx.stafRolePermission.deleteMany({ where: { staffRoleId: id } });
if (dto.permissionIds.length > 0) {
  await tx.stafRolePermission.createMany({
    data: dto.permissionIds.map((staffPermissionId) => ({
      staffRoleId: id,
      staffPermissionId,
    })),
  });
}
const affectedAccounts = await tx.staffAccount.count({
  where: { staffUser: { is: { staffRoleId: id } } },
});
const revoked = await tx.adminSession.updateMany({
  where: {
    isActive: true,
    admin: { staffUser: { is: { staffRoleId: id } } },
  },
  data: { isActive: false },
});
```

Usar el modelo de sesión que realmente valida `AdminJwtGuard`; si la sesión
canónica es `StaffSession`, revocar esa tabla y ajustar la expectativa a
`session_token/is_active`. No revocar una tabla que el guard no consulta.

- [ ] **Step 4: Exponer endpoint**

```ts
@AdminAuthorized('manage_role_permissions')
@Put(':id/permissions')
replacePermissions(
  @Param('id', ParseUUIDPipe) id: string,
  @Body() dto: ReplaceStaffRolePermissionsDto,
) {
  return this.useCase.replacePermissions(id, dto);
}
```

- [ ] **Step 5: Ejecutar GREEN y regresión de sesión**

Run:

```powershell
pnpm test -- --runInBand src/admin-staff-roles-permissions.spec.ts src/admin-auth-guards.spec.ts src/admin-staff-role-permissions.spec.ts
pnpm run build
```

Expected: PASS.

- [ ] **Step 6: Checkpoint Git condicionado**

Commit si Git funciona:

```powershell
git add src/aplication/dtos/admin/staff-roles src/domain/repositories/admin/staff-roles src/aplication/use-cases/admin/staff-roles src/infrastructure/persistence/prisma/admin/staff-roles src/presentation/rest/admin/staff-roles src/admin-staff-roles-permissions.spec.ts
git commit -m "feat: replace staff role permissions safely"
```

---

### Task 5: Unicidad efectiva del Administrador y defensa en autenticación

**Files:**
- Modify: `src/admin-auth-guards.spec.ts`
- Modify: `src/admin-login-security.spec.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/auth/login-admin.repository.ts`
- Modify only if required by failing test: `src/presentation/rest/common/guards/admin/admin.guard.ts`
- Create: `src/admin-master-role-invariants.spec.ts`

**Interfaces:**
- Consumes: `StaffRole.isActive`, `StaffAccount.status`, relación `StaffUser.staffRole`.
- Produces: error externo uniforme `INVALID_SESSION` para rol inactivo.

- [ ] **Step 1: Escribir pruebas de defensa**

```ts
it('rechaza login cuando el rol Staff está inactivo', async () => {
  prisma.staffAccount.findUnique.mockResolvedValue(
    accountWithRole({ isActive: false }),
  );
  await expect(repository.login(validCredentials))
    .rejects.toMatchObject({ response: { code: 'INVALID_CREDENTIALS' } });
});

it('revoca y rechaza una sesión cuyo rol se volvió inactivo', async () => {
  sessionQuery.mockResolvedValue(sessionWithRole({ isActive: false }));
  await expect(guard.canActivate(context))
    .rejects.toBeInstanceOf(UnauthorizedException);
});
```

Añadir prueba que detecte más de un `StaffUser` con rol `Administrador` y haga
fallar la operación crítica con `MASTER_ROLE_INVARIANT_BROKEN`.

- [ ] **Step 2: Ejecutar RED o comprobar cobertura existente**

Run:

```powershell
pnpm test -- --runInBand src/admin-auth-guards.spec.ts src/admin-login-security.spec.ts src/admin-master-role-invariants.spec.ts
```

Expected: las pruebas nuevas fallan; las existentes pueden demostrar que parte
de la defensa ya está implementada.

- [ ] **Step 3: Completar validación mínima**

La consulta de login debe seleccionar:

```ts
staffRole: {
  select: {
    id: true,
    name: true,
    isActive: true,
  },
},
```

Antes de emitir sesión:

```ts
if (!account.staffUser?.staffRole?.isActive) {
  throw invalidCredentials();
}
```

El guard debe invalidar la sesión canónica antes de responder 401 cuando
detecte el rol inactivo.

- [ ] **Step 4: Ejecutar GREEN**

Run:

```powershell
pnpm test -- --runInBand src/admin-auth-guards.spec.ts src/admin-login-security.spec.ts src/admin-master-role-invariants.spec.ts
pnpm run build
```

Expected: PASS.

- [ ] **Step 5: Checkpoint Git condicionado**

Commit si Git funciona:

```powershell
git add src/admin-auth-guards.spec.ts src/admin-login-security.spec.ts src/admin-master-role-invariants.spec.ts src/infrastructure/persistence/prisma/admin/auth/login-admin.repository.ts src/presentation/rest/common/guards/admin/admin.guard.ts
git commit -m "fix: reject inactive staff roles"
```

---

### Task 6: Transferencia maestra con contraseña y OTP

**Files:**
- Create: `src/aplication/dtos/admin/staff-roles/master-transfer.dto.ts`
- Modify: `src/domain/repositories/admin/staff-roles/staff-roles.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-roles/staff-roles.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository.ts`
- Modify: `src/presentation/rest/admin/staff-roles/staff-roles.controller.ts`
- Reuse: infraestructura de email y hashing ya usada por login administrativo
- Create: `src/admin-master-role-transfer.spec.ts`

**Interfaces:**
- Produces:

```ts
class RequestMasterRoleTransferDto {
  @IsUUID('4')
  targetAccountId!: string;

  @IsUUID('4')
  previousMasterRoleId!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

class ConfirmMasterRoleTransferDto {
  @IsString()
  challengeToken!: string;

  @Matches(/^\d{6}$/)
  verificationCode!: string;
}

interface MasterTransferRequestResult {
  challengeToken: string;
  expiresInSeconds: number;
}
```

- Produces repository methods:

```ts
listTransferCandidates(actorId: string): Promise<MasterTransferCandidates>;
requestMasterTransfer(
  actorId: string,
  dto: RequestMasterRoleTransferDto,
): Promise<MasterTransferRequestResult>;
confirmMasterTransfer(
  actorId: string,
  dto: ConfirmMasterRoleTransferDto,
): Promise<{ transferred: true }>;
```

- [ ] **Step 1: Escribir pruebas fallidas del request**

Cubrir:

- actor no tiene rol exacto `Administrador`;
- contraseña incorrecta;
- destino igual al actor;
- destino suspendido/inactivo/incompleto;
- rol de reemplazo inactivo o protegido;
- segundo Administrador preexistente;
- código almacenado solo como hash;
- email enviado únicamente al actor;
- nueva solicitud invalida el OTP anterior;
- throttling y ventana mínima de reenvío.

Ejemplo:

```ts
expect(emailService.sendAdminMasterTransferCode).toHaveBeenCalledWith(
  actor.email,
  expect.stringMatching(/^\d{6}$/),
);
expect(accountUpdate.data.loginVerificationCodeHash)
  .not.toEqual(expect.stringMatching(/^\d{6}$/));
```

- [ ] **Step 2: Ejecutar RED del request**

Run:

```powershell
pnpm test -- --runInBand src/admin-master-role-transfer.spec.ts
```

Expected: FAIL.

- [ ] **Step 3: Implementar desafío firmado**

Firmar con el secreto administrativo existente un token de propósito limitado:

```ts
interface MasterTransferChallenge {
  purpose: 'master-role-transfer';
  actorId: string;
  targetAccountId: string;
  previousMasterRoleId: string;
  nonce: string;
}
```

El token expirará en 15 minutos. Guardar en `StaffAccount` el hash del OTP,
expiración, intentos en cero y `sentAt`. No incluir contraseña, correo ni OTP
en el token.

- [ ] **Step 4: Escribir pruebas fallidas de confirmación**

Cubrir:

- token con propósito incorrecto;
- actor distinto al token;
- OTP incorrecto incrementa intentos;
- sexto intento bloquea el desafío;
- expiración;
- token anterior reemplazado;
- carrera concurrente;
- transferencia atómica;
- sesiones de ambas cuentas revocadas;
- OTP limpiado;
- no se devuelve token de sesión.

Orden esperado:

```ts
expect(calls).toEqual([
  'verify-challenge',
  'verify-otp',
  'recheck-master',
  'recheck-target',
  'recheck-fallback-role',
  'assign-target-master',
  'assign-previous-master-fallback',
  'revoke-both-sessions',
  'clear-challenge',
]);
```

- [ ] **Step 5: Implementar confirmación serializable**

Usar:

```ts
return prisma.$transaction(
  async (tx) => {
    const masterUsers = await tx.staffUser.findMany({
      where: { staffRole: { name: 'Administrador' } },
      select: { id: true, accounts: { select: { id: true } } },
    });
    if (masterUsers.length !== 1) throw masterInvariantBroken();

    await tx.staffUser.update({
      where: { id: targetStaffUserId },
      data: { staffRoleId: administratorRoleId },
    });
    await tx.staffUser.update({
      where: { id: actorStaffUserId },
      data: { staffRoleId: dto.previousMasterRoleId },
    });
    await tx.staffSession.updateMany({
      where: { account_id: { in: [actorId, dto.targetAccountId] }, is_active: true },
      data: { is_active: false },
    });
    await tx.staffAccount.update({
      where: { id: actorId },
      data: {
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: null,
      },
    });
    return { transferred: true as const };
  },
  { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
);
```

Confirmar los nombres reales de campos de `StaffSession` desde el cliente
Prisma generado antes de escribir la consulta.

- [ ] **Step 6: Exponer endpoints y exclusividad maestra**

```ts
@AdminAuthorized('transfer_master_role')
@Get('master-transfer/candidates')
candidates(@CurrentAdmin() actor: AdminAuthContext) {}

@AdminAuthorized('transfer_master_role')
@Post('master-transfer/request')
requestTransfer(
  @CurrentAdmin() actor: AdminAuthContext,
  @Body() dto: RequestMasterRoleTransferDto,
) {}

@AdminAuthorized('transfer_master_role')
@Post('master-transfer/confirm')
confirmTransfer(
  @CurrentAdmin() actor: AdminAuthContext,
  @Body() dto: ConfirmMasterRoleTransferDto,
) {}
```

El caso de uso debe exigir además `actor.role.name === 'Administrador'`.

- [ ] **Step 7: Ejecutar GREEN y regresiones de OTP**

Run:

```powershell
pnpm test -- --runInBand src/admin-master-role-transfer.spec.ts src/admin-login-security.spec.ts src/auth-logins.spec.ts
pnpm run build
```

Expected: PASS.

- [ ] **Step 8: Checkpoint Git condicionado**

Commit si Git funciona:

```powershell
git add src/aplication/dtos/admin/staff-roles/master-transfer.dto.ts src/domain/repositories/admin/staff-roles src/aplication/use-cases/admin/staff-roles src/infrastructure/persistence/prisma/admin/staff-roles src/presentation/rest/admin/staff-roles src/admin-master-role-transfer.spec.ts
git commit -m "feat: transfer master staff role securely"
```

---

### Task 7: Wiring, metadata y retiro de rutas heredadas

**Files:**
- Modify: `src/presentation/rest/admin/admin.module.ts`
- Modify: `src/presentation/rest/admin/access/access.controller.ts`
- Modify: `src/presentation/rest/admin/access/admin.access.module.ts`
- Modify: `src/admin-endpoint-permissions.spec.ts`
- Create: `src/admin-staff-roles-boundary.spec.ts`

**Interfaces:**
- Consumes: `AdminStaffRolesModule`.
- Produces: una sola API pública Staff Roles bajo `/admin/staff-roles`.

- [ ] **Step 1: Escribir pruebas fallidas de wiring y metadata**

Matriz:

```ts
[
  ['list', 'view_roles'],
  ['permissionCatalog', 'view_roles'],
  ['findOne', 'view_roles'],
  ['create', 'create_roles'],
  ['update', 'update_roles'],
  ['replacePermissions', 'manage_role_permissions'],
  ['activate', 'toggle_roles'],
  ['deactivate', 'toggle_roles'],
  ['candidates', 'transfer_master_role'],
  ['requestTransfer', 'transfer_master_role'],
  ['confirmTransfer', 'transfer_master_role'],
]
```

La prueba de fronteras debe fallar si vuelven a existir:

```ts
'GET /admin/roles'
'GET /admin/roles/:id'
'POST /admin/role/assign-permission'
'DELETE /admin/role/remove-permission'
```

como operaciones Staff públicas.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
pnpm test -- --runInBand src/admin-endpoint-permissions.spec.ts src/admin-staff-roles-boundary.spec.ts
```

Expected: FAIL porque el módulo aún no está conectado y siguen rutas heredadas.

- [ ] **Step 3: Integrar módulo**

```ts
imports: [
  // módulos existentes
  AdminStaffManagementModule,
  AdminStaffRolesModule,
],
exports: [
  // módulos existentes
  AdminStaffManagementModule,
  AdminStaffRolesModule,
],
```

- [ ] **Step 4: Retirar únicamente las rutas Staff heredadas**

Eliminar del controller heredado `roles`, `rolesforId`, `assignPermission` y
`removePermission` cuando sus consumidores hayan migrado. Mantener
`my/access` y cualquier operación no sustituida. Retirar providers/imports que
queden realmente sin uso, sin tocar roles de empresas.

- [ ] **Step 5: Ejecutar GREEN, suite completa y build**

Run:

```powershell
pnpm test -- --runInBand src/admin-endpoint-permissions.spec.ts src/admin-staff-roles-boundary.spec.ts
pnpm test -- --runInBand
pnpm run build
```

Expected: todas las suites PASS.

- [ ] **Step 6: Checkpoint Git condicionado**

Commit si Git funciona:

```powershell
git add src/presentation/rest/admin/admin.module.ts src/presentation/rest/admin/access src/admin-endpoint-permissions.spec.ts src/admin-staff-roles-boundary.spec.ts
git commit -m "refactor: isolate staff roles endpoints"
```

---

### Task 8: Contratos, servicio y hooks frontend

**Files:**
- Create: `src/features/roles/staff/contracts/staff-roles.contract.ts`
- Create: `src/features/roles/staff/contracts/staff-roles.contract.test.mjs`
- Create: `src/features/roles/staff/services/staff-roles.service.ts`
- Create: `src/features/roles/staff/hooks/useStaffRoles.ts`
- Modify: `src/services/queryClient.ts`

**Interfaces:**
- Produces:

```ts
export interface StaffRoleFilters {
  page: number;
  limit: number;
  search?: string;
  status?: 'active' | 'inactive';
}

export interface StaffRoleSummary {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isProtected: boolean;
  permissionCount: number;
  userCount: number;
  updatedAt: string;
}

export interface MasterTransferRequest {
  targetAccountId: string;
  previousMasterRoleId: string;
  password: string;
}
```

- Produces query key factory:

```ts
export const staffRoleKeys = {
  all: ['staff-roles'] as const,
  lists: () => [...staffRoleKeys.all, 'list'] as const,
  list: (filters: StaffRoleFilters) => [...staffRoleKeys.lists(), filters] as const,
  detail: (id: string) => [...staffRoleKeys.all, 'detail', id] as const,
  catalog: () => [...staffRoleKeys.all, 'permission-catalog'] as const,
  candidates: () => [...staffRoleKeys.all, 'master-candidates'] as const,
};
```

- [ ] **Step 1: Escribir pruebas fallidas de contratos**

Cubrir:

```js
assert.equal(buildStaffRoleQuery({
  page: 2,
  limit: 10,
  search: '  soporte  ',
  status: 'active',
}), 'page=2&limit=10&search=soporte&status=active');

assert.deepEqual(
  getRoleActions({
    role: protectedRole,
    permissions: ['update_roles', 'toggle_roles'],
    isMasterActor: false,
  }),
  { view: true, edit: false, permissions: false, toggle: false, transfer: false },
);
```

Probar que el payload OTP contiene solo `challengeToken` y
`verificationCode`.

- [ ] **Step 2: Ejecutar RED**

Run desde el frontend:

```powershell
node --experimental-strip-types --test src/features/roles/staff/contracts/staff-roles.contract.test.mjs
```

Expected: FAIL por contrato inexistente.

- [ ] **Step 3: Implementar contratos y servicio**

Servicio:

```ts
export const staffRolesService = {
  list: (filters: StaffRoleFilters) =>
    api.get<StaffRolesPage>('admin/staff-roles', { params: filters })
      .then(({ data }) => data),
  detail: (id: string) =>
    api.get<StaffRoleDetail>(`admin/staff-roles/${id}`).then(({ data }) => data),
  create: (payload: CreateStaffRolePayload) =>
    api.post<StaffRoleDetail>('admin/staff-roles', payload).then(({ data }) => data),
  replacePermissions: (id: string, permissionIds: string[]) =>
    api.put(`admin/staff-roles/${id}/permissions`, { permissionIds })
      .then(({ data }) => data),
};
```

Añadir los endpoints restantes con la misma regla: retornar `response.data`,
no capturar errores, no imprimir payloads.

- [ ] **Step 4: Implementar hooks e invalidaciones**

Después de permisos:

```ts
await Promise.all([
  queryClient.invalidateQueries({ queryKey: staffRoleKeys.lists() }),
  queryClient.invalidateQueries({ queryKey: staffRoleKeys.detail(roleId) }),
  queryClient.invalidateQueries({ queryKey: privateSessionQueryKeys.access }),
  queryClient.invalidateQueries({ queryKey: ['staff-administrators'] }),
]);
```

Después de transferencia:

```ts
clearPrivateSessionCache(queryClient);
queryClient.removeQueries({ queryKey: staffRoleKeys.all });
```

Cada mutación que reciba contraseña debe llamar `mutation.reset()` al cerrar o
terminar para no conservar `variables`.

- [ ] **Step 5: Ejecutar GREEN y TypeScript enfocado**

Run:

```powershell
node --experimental-strip-types --test src/features/roles/staff/contracts/staff-roles.contract.test.mjs
npx tsc --noEmit --pretty false
```

Si el TypeScript global falla por errores preexistentes ajenos, ejecutar el
comando enfocado ya utilizado por el proyecto y registrar separadamente ambos
resultados.

- [ ] **Step 6: Checkpoint Git condicionado**

Si Git funciona en el frontend:

```powershell
git add src/features/roles/staff src/services/queryClient.ts
git commit -m "feat: add staff roles frontend contracts"
```

---

### Task 9: Página, tabla, filtros y formularios frontend

**Files:**
- Replace: `src/features/roles/pages/RolesPage.tsx`
- Create: `src/features/roles/staff/components/StaffRoleFormDialog.tsx`
- Create: `src/features/roles/staff/components/StaffRolePermissionsDialog.tsx`
- Create: `src/features/roles/staff/components/StaffRoleStatusDialog.tsx`
- Create: `src/features/roles/staff/components/MasterRoleTransferDialog.tsx`
- Create: `src/features/roles/staff/contracts/staff-role-form.contract.ts`
- Create: `src/features/roles/staff/contracts/staff-role-form.contract.test.mjs`
- Modify: `src/routers/routes.tsx`

**Interfaces:**
- Consumes: contratos, servicio, hooks y claves de Task 8.
- Produces: ruta `/settings/staff-roles` protegida por `view_roles`.

- [ ] **Step 1: Escribir pruebas fallidas de reglas de formulario**

```js
assert.deepEqual(
  validateStaffRoleForm({ name: ' ', description: '', permissionIds: [] }),
  { name: 'El nombre del rol es obligatorio.' },
);

assert.deepEqual(
  getTransferStepVisibility('otp'),
  {
    showTarget: false,
    showFallbackRole: false,
    showPassword: false,
    showEmail: false,
    showOtp: true,
  },
);
```

Probar selección individual, selección por módulo y contador de cambios sin
mutar el array original.

- [ ] **Step 2: Ejecutar RED**

Run:

```powershell
node --experimental-strip-types --test src/features/roles/staff/contracts/staff-role-form.contract.test.mjs
```

Expected: FAIL.

- [ ] **Step 3: Implementar página con componentes visuales existentes**

La página debe componer:

```tsx
<HeaderSection
  title="Roles y permisos"
  description="Gestiona los accesos del equipo administrativo."
  buttonLabel={canCreate ? "Crear rol" : undefined}
  onButtonClick={canCreate ? openCreate : undefined}
/>
<FilterPanel>{/* búsqueda y estado */}</FilterPanel>
<DataTable
  data={rolesQuery.data?.items ?? []}
  headers={columns}
  currentPage={page}
  totalPages={rolesQuery.data?.pagination.totalPages ?? 1}
  onPageChange={setPage}
/>
```

Reutilizar exactamente las props reales de esos componentes; adaptar la
composición, no duplicar una segunda tabla o header.

- [ ] **Step 4: Implementar crear/editar**

`StaffRoleFormDialog`:

- limpia inputs al cerrar;
- deshabilita submit durante `isPending`;
- no muestra permisos que el actor no puede consultar;
- crea con selección inicial;
- edita solo nombre y descripción;
- llama `mutation.reset()` después de cerrar.

- [ ] **Step 5: Implementar permisos**

`StaffRolePermissionsDialog`:

- agrupa por módulo;
- permite buscar;
- selección individual y por módulo;
- mantiene copia local solo después de que `isFetching` sea falso;
- bloquea submit durante refetch;
- muestra `affectedAccounts`;
- advierte cierre de sesiones;
- no abre para roles protegidos.

- [ ] **Step 6: Implementar estado**

`StaffRoleStatusDialog`:

```tsx
const blocked = action === 'deactivate' && role.userCount > 0;
```

Si está bloqueado, mostrar cantidad de usuarios y no invocar la mutación.

- [ ] **Step 7: Implementar transferencia en dos pasos**

En paso `request` mostrar destino, rol de reemplazo y contraseña. Después de
`requestMasterTransfer`:

```ts
setChallengeToken(result.challengeToken);
setPassword('');
requestMutation.reset();
setStep('otp');
```

En paso `otp` renderizar exclusivamente el input del código y texto genérico
“Ingresa el código de seis dígitos enviado a tu correo”. No renderizar email,
password, destino ni rol anterior. Tras éxito limpiar todo el estado, limpiar
caché privada y navegar a `/login`.

- [ ] **Step 8: Integrar ruta y menú**

Importar `RolesPage` y añadir bajo Configuración:

```tsx
{
  id: 'roles_staff',
  path: '/settings/staff-roles',
  label: 'Roles y permisos',
  icon: <ShieldCheck size={18} />,
  element: <RolesPage />,
  requiredPermissions: ['view_roles'],
}
```

Mantener intacta la ruta de roles de empresas.

- [ ] **Step 9: Ejecutar GREEN, pruebas frontend y build**

Run:

```powershell
node --experimental-strip-types --test src/features/roles/staff/contracts/staff-role-form.contract.test.mjs src/features/roles/staff/contracts/staff-roles.contract.test.mjs
npm test
npx vite build
```

Expected: pruebas y Vite build PASS.

- [ ] **Step 10: Checkpoint Git condicionado**

Si Git funciona:

```powershell
git add src/features/roles/pages/RolesPage.tsx src/features/roles/staff src/routers/routes.tsx
git commit -m "feat: build staff roles management page"
```

---

### Task 10: Verificación integral y documentación de entrega

**Files:**
- Modify: `docs/superpowers/plans/2026-07-25-admin-staff-roles-management.md` solo para marcar pasos completados.
- Create: `.superpowers/sdd/2026-07-25-admin-staff-roles-management/progress.md`
- Test: todas las suites backend y frontend.

**Interfaces:**
- Consumes: todas las tareas anteriores.
- Produces: evidencia reproducible de que el módulo cumple la especificación.

- [ ] **Step 1: Verificar que Prisma no cambió**

Run:

```powershell
Get-Item prisma/schema.prisma | Select-Object FullName,Length,LastWriteTime
git diff -- prisma/schema.prisma
```

Si Git sigue indisponible, comparar el archivo con la copia/base disponible y
confirmar que ninguna tarea lo editó.

- [ ] **Step 2: Ejecutar backend completo**

Run:

```powershell
pnpm test -- --runInBand
pnpm run build
```

Expected: todas las suites PASS y NestJS compila.

- [ ] **Step 3: Ejecutar frontend completo**

Run desde el frontend:

```powershell
npm test
node --experimental-strip-types --test src/features/roles/staff/contracts/staff-role-form.contract.test.mjs src/features/roles/staff/contracts/staff-roles.contract.test.mjs
npx vite build
```

No ejecutar `pnpm install`, `npm install` ni equivalentes.

- [ ] **Step 4: Inspección estática de fronteras**

Run:

```powershell
rg -n \"Permission|AdminAccess|CompanyRole\" src/aplication/use-cases/admin/staff-roles src/infrastructure/persistence/prisma/admin/staff-roles src/presentation/rest/admin/staff-roles
rg -n \"console\\.(log|error)|password|verificationCode\" src/features/roles/staff
rg -n \"admin/staff-roles\" src/features/roles/staff
```

Expected:

- cero uso de modelos no Staff;
- cero logs de datos sensibles;
- todas las URLs frontend usan el prefijo canónico.

- [ ] **Step 5: Auditar criterios funcionales**

Registrar evidencia para:

1. listado real sin mocks;
2. creación y edición;
3. bloqueo de roles protegidos;
4. bloqueo de desactivación con usuarios;
5. revocación de sesiones;
6. rechazo de roles inactivos;
7. unicidad del Administrador;
8. transferencia contraseña + OTP;
9. limpieza de secretos en frontend;
10. autorización por cada permiso individual.

- [ ] **Step 6: Checkpoint final condicionado**

Si Git funciona:

```powershell
git add docs/superpowers/plans/2026-07-25-admin-staff-roles-management.md .superpowers/sdd/2026-07-25-admin-staff-roles-management/progress.md
git commit -m "docs: record staff roles verification"
```

Si Git no funciona, dejar el ledger con todos los comandos, códigos de salida y
conteos de pruebas.
