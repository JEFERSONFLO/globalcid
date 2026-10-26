### Task 2: Contratos, listado, detalle y opciones de rol

**Files:**
- Create: `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- Create: `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- Create: `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- Create: `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- Create: `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- Create: `src/presentation/rest/admin/staff-administrators/admin-staff-management.module.ts`
- Create: `src/admin-staff-administrators-query.spec.ts`

**Interfaces:**

```ts
interface StaffAdministratorListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: Status;
  roleId?: string;
}

interface StaffAdministratorSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: Status;
  role: { id: string; name: string };
  lastLogin: string | null;
  createdAt: string;
}
```

Produce:
- `GET /admin/staff-administrators`
- `GET /admin/staff-administrators/roles`
- `GET /admin/staff-administrators/:id`

**Required tests (write first and verify RED):**

```ts
it('pagina y filtra StaffAccount sin secretos');
it('busca por nombre, apellido o email normalizado');
it('excluye Suspendido de roles seleccionables');
it('responde STAFF_ADMIN_NOT_FOUND para un id inexistente');
it('no selecciona password, OTP, lockUntil ni token');
```

Inspect controller metadata and require `ADMIN_PERMISSION_KEY === 'view_admin'`
on all three handlers.

**Implementation:**

```ts
export class ListStaffAdministratorsQueryDto {
  @Type(() => Number) @IsInt() @Min(1) page = 1;
  @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(Status) status?: Status;
  @IsOptional() @IsUUID() roleId?: string;
}
```

The repository selects only public fields from `staffAccount`, `staffUser`,
`staffRole`. Apply `skip`, `take`, `orderBy`; return
`{ data, meta: { total, page, limit, lastPage } }`.

Controller:

```ts
@AdminAuthorized('view_admin') @Get()
list(@Query() query: ListStaffAdministratorsQueryDto) {}

@AdminAuthorized('view_admin') @Get('roles')
listRoles() {}

@AdminAuthorized('view_admin') @Get(':id')
findOne(@Param('id', ParseUUIDPipe) id: string) {}
```

Declare `roles` before `:id`.

**Commands:**

RED and GREEN:
`npm test -- --runInBand src/admin-staff-administrators-query.spec.ts`

Final:
`npm run build`

**Global constraints:**
- No modificar `prisma/schema.prisma`; no instalar dependencias.
- No usar `Account`, `User`, `Permission` ni `AdminAccess`.
- No secrets/logs; no role-name authorization bypass.
- TDD real with recorded RED and GREEN.
- Do not wire the new module into `AdminModule` yet; that is Task 6.
- Do not commit because `.git` is unavailable.

**Report contract:**

Write `.superpowers/sdd/2026-07-25-staff-administrators-management/task-2-report.md`
with status, changed files, RED/GREEN/build evidence, public response shape,
self-review and concerns. Return only status, one-line tests and concerns.
