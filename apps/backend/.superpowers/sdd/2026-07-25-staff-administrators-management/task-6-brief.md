### Task 6: Integración del módulo y retiro de lógica mezclada

**Files:**
- Modify: `src/presentation/rest/admin/admin.module.ts`
- Modify: `src/presentation/rest/admin/admin/admin.controller.ts`
- Modify: `src/aplication/use-cases/admin/admin/admin.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/admin/admin.repository.ts`
- Modify: `src/admin-endpoint-permissions.spec.ts`
- Create: `src/admin-staff-module-boundaries.spec.ts`

**Required behavior:**

- Import/export `AdminStaffManagementModule` from root `AdminModule`.
- Remove from general AdminController:
  - GET `all` / `findAll`
  - POST `create/admin` / `create`
  - GET `permissions/:permission` / `permissionsAdmin`
  - GET `permissions` / `permissionsAll`
  - POST `assign/permissions` / `assignpermissions`
  - POST `assign/permissions/delete` / `removePermission`
  - POST `admins/permissions` / `permissions`
- Remove matching methods from general use case/repository and now-unused
  imports.
- Preserve profile/self, password, company, payment, rating and unrelated
  methods exactly.
- Do not modify normal user controllers/repositories.

**Write boundary test first and verify RED:**

```ts
expect(generalAdminController).not.toMatch(/create\/admin|admins\/permissions/);
expect(generalAdminRepository).not.toMatch(/stafRolePermission|staffRole\.find/);
expect(staffRepository).not.toMatch(
  /prisma\.(account|user|permission|adminAccess)\./,
);
```

Also require AdminModule import/export and absence of all legacy routes listed
above. Avoid false positives from unrelated `staffRole` selections if none
belong to migrated admin management; test precise old method/Prisma patterns.

**Endpoint metadata update:**

Update `src/admin-endpoint-permissions.spec.ts` imports/matrix so all new
handlers are inspected:

- list/detail/roles -> view_admin
- create -> add_admin
- update -> update_admin
- changeRole -> change_admin_role
- suspend -> suspend_admin
- remove/delete -> delete_admin
- reactivate -> reactivate_admin
- role permissions GET -> view_permissions
- role permissions PUT -> manage_admin_permissions

Remove old AdminController matrix entries for migrated handlers.

**Commands:**

RED/GREEN boundary:
`npm test -- --runInBand src/admin-staff-module-boundaries.spec.ts`

Metadata:
`npm test -- --runInBand src/admin-endpoint-permissions.spec.ts`

Complete backend:
`npm test -- --runInBand`
`npm run build`

**Constraints:**
- No schema/install/forbidden Staff module tables/sensitive logs.
- Only retire code whose behavior exists in new module.
- No frontend changes yet.
- TDD evidence, no commit.

Write report `task-6-report.md`.
