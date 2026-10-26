### Task 5: Permisos administrados exclusivamente por rol

**Files:**
- Create: `src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto.ts`
- Modify Staff repository interface/use case/Prisma repository/controller.
- Create: `src/admin-staff-role-permissions.spec.ts`

**DTO:**

```ts
class ReplaceStaffRolePermissionsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}
```

Empty list is allowed for nontechnical roles. `Suspendido` is never editable
and always has zero permissions.

**Endpoints:**

- `GET /admin/staff-administrators/roles/:roleId/permissions`
  with `view_permissions`.
- `PUT /admin/staff-administrators/roles/:roleId/permissions`
  with `manage_admin_permissions`.

Ensure route order does not let generic `:id` capture `roles/...`.

**Write tests first / verify RED:**

- query groups permissions by StaffModule and marks `assigned`;
- returns role and `affectedActiveAccounts`;
- role missing gives `STAFF_ROLE_NOT_FOUND`;
- any operation on exact `Suspendido` is rejected;
- IDs must all exist in StaffPermission;
- replace is atomic deleteMany + createMany skipDuplicates;
- empty list performs delete and no create;
- active sessions of every account sharing role are revoked;
- metadata exact for both handlers;
- no Account/User/Permission/AdminAccess usage.

**Response:**

```ts
{
  role: { id, name },
  affectedActiveAccounts: number,
  modules: [{
    id, key, name,
    permissions: [{ id, key, name, description, assigned }],
  }],
}
```

**Replace transaction:**

1. Require role exists and name != `Suspendido`.
2. Validate every ID exists in `StaffPermission`.
3. Delete existing `StafRolePermission`.
4. If nonempty createMany with `{ staffRoleId, staffPermissionId }`,
   `skipDuplicates: true`.
5. Find all StaffAccount IDs whose StaffUser has that role and status Active.
6. Revoke all active AdminSession for those IDs before commit.
7. Return affected count and refreshed role-permissions response or a stable
   success contract consistent with controller tests.

**Commands:**

RED/GREEN:
`npm test -- --runInBand src/admin-staff-role-permissions.spec.ts`

Regression/build:
`npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts src/admin-staff-administrators-write.spec.ts src/admin-staff-administrators-query.spec.ts`
`npm run build`

**Constraints:** no schema/install/forbidden tables/wiring/sensitive logs;
preserve previous tasks; TDD evidence; no commit.

Write report `task-5-report.md` in this SDD workspace.
