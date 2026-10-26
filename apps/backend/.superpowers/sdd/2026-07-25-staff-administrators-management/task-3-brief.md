### Task 3: Creación, actualización y cambio de rol

**Files:**
- Modify: `src/aplication/dtos/admin/staff-administrators/staff-administrator.dto.ts`
- Modify: `src/domain/repositories/admin/staff-administrators/staff-administrators.repository.ts`
- Modify: `src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case.ts`
- Modify: `src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository.ts`
- Modify: `src/presentation/rest/admin/staff-administrators/staff-administrators.controller.ts`
- Create: `src/admin-staff-administrators-write.spec.ts`

**Required DTO contracts:**

```ts
interface CreateStaffAdministratorDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  staffRoleId: string;
}
interface UpdateStaffAdministratorDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
}
interface ChangeStaffAdministratorRoleDto { staffRoleId: string; }
```

Use class-validator. Password rules must match current `CreateAdminDto`: at
least 8 chars, upper, lower, number and special. Phone optional but if present
exactly 9 digits. IDs UUID.

**Write tests first and verify RED:**

- valid create returns no password/hash;
- email is trim/lowercase and duplicate gives 409
  `STAFF_EMAIL_ALREADY_EXISTS`;
- mismatch gives 400 `PASSWORD_CONFIRMATION_MISMATCH`;
- missing/inactive/Suspendido role rejected with stable codes;
- update basic fields for non-Deleted target;
- changing role only for Active account;
- actor cannot change own role: 403 `SELF_ADMIN_ACTION_FORBIDDEN`;
- changing role revokes all active AdminSession rows;
- metadata: POST `add_admin`, PATCH base `update_admin`, PATCH role
  `change_admin_role`.

**Implementation details:**

Add private repository helpers:

```ts
requireAssignableRole(tx: Prisma.TransactionClient, roleId: string)
requireTarget(tx: Prisma.TransactionClient, accountId: string)
assertNotSelf(actorId: string, targetId: string)
```

Role must be `isActive: true` and `name !== 'Suspendido'`.

Create in a transaction; normalize email and call
`hashPassword(dto.password, 10)`. Update only firstName, lastName, phone.

Change role transaction:

```ts
await tx.staffUser.update({
  where: { id: target.staffUser.id },
  data: { staffRoleId: role.id },
});
await tx.adminSession.updateMany({
  where: { adminId: target.id, isActive: true },
  data: { isActive: false },
});
```

**Endpoints:**

```ts
@AdminAuthorized('add_admin') @Post()
@AdminAuthorized('update_admin') @Patch(':id')
@AdminAuthorized('change_admin_role') @Patch(':id/role')
```

Put static/specific routes before `:id` when needed.

**Commands:**

RED/GREEN:
`npm test -- --runInBand src/admin-staff-administrators-write.spec.ts`

Regression/build:
`npm test -- --runInBand src/admin-auth-guards.spec.ts`
`npm run build`

**Constraints:**
- No schema, installs, forbidden tables, sensitive logs or AdminModule wiring.
- TDD evidence required.
- Do not overwrite Task 2 behavior/tests.
- No commits; `.git` unavailable.

**Report:**

Write `.superpowers/sdd/2026-07-25-staff-administrators-management/task-3-report.md`
with status, files, RED/GREEN/build output, error codes and self-review.
