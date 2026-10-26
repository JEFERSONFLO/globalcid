### Task 4: Suspensión, eliminación lógica y reactivación

**Files:**
- Modify DTO, repository interface/use case/Prisma repository/controller under
  `staff-administrators`.
- Create: `src/admin-staff-administrators-lifecycle.spec.ts`

**Contract:**

```ts
class ReactivateStaffAdministratorDto {
  @IsUUID()
  staffRoleId!: string;
}
```

Transitions:
- `Active → Suspended`
- `Active|Suspended → Deleted`
- `Suspended|Deleted → Active`

**Write tests first and verify RED:**

```ts
it('suspende, asigna Suspendido y revoca todas las sesiones en una transacción');
it('elimina lógicamente sin borrar StaffAccount ni StaffUser');
it('bloquea suspender y eliminar la cuenta propia');
it('reactiva solo con un rol activo explícito');
it('no restaura el rol anterior');
it('rechaza transiciones incompatibles con INVALID_STATUS_TRANSITION');
it('un fallo intermedio revierte estado, rol y sesiones');
```

Also inspect metadata:
- suspend `suspend_admin`
- delete `delete_admin`
- reactivate `reactivate_admin`

**Implementation:**

Internal `restrictAccount(actorId, targetId, nextStatus:
'Suspended'|'Deleted')`. Inside one `prisma.$transaction`:

1. Assert actor != target.
2. Resolve target and validate transition.
3. Resolve exact role `Suspendido`.
4. Update `StaffAccount.status`.
5. Update `StaffUser.staffRoleId`.
6. `AdminSession.updateMany({ where: { adminId, isActive: true }, data:
   { isActive: false } })`.

Never delete Staff rows.

Reactivate only Suspended/Deleted, requires assignable active nontechnical role,
updates status+role atomically, and never creates/reactivates sessions.

Stable errors:
- `SELF_ADMIN_ACTION_FORBIDDEN`
- `INVALID_STATUS_TRANSITION`
- `STAFF_ADMIN_NOT_FOUND`
- `STAFF_ROLE_NOT_FOUND`
- `TECHNICAL_ROLE_NOT_ASSIGNABLE`

**Endpoints:**

```ts
@AdminAuthorized('suspend_admin') @Post(':id/suspend')
@AdminAuthorized('delete_admin') @Delete(':id')
@AdminAuthorized('reactivate_admin') @Post(':id/reactivate')
```

Specific routes must precede generic PATCH/GET routes where resolution matters.

**Commands:**

RED/GREEN:
`npm test -- --runInBand src/admin-staff-administrators-lifecycle.spec.ts`

Regression/build:
`npm test -- --runInBand src/admin-staff-administrators-write.spec.ts src/admin-staff-administrators-query.spec.ts`
`npm run build`

**Constraints:**
- No schema/install/forbidden tables/wiring.
- TDD evidence. Preserve prior behavior.
- No physical deletion. No old-role restoration.
- No commits.

Write full report to `task-4-report.md` in this SDD workspace.
