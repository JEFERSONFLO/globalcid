### Task 7: Contrato frontend, servicios y hooks Staff

**Frontend root:**
`C:\Users\fflor\Desktop\NextBoost\AppReservas\app-reservas-web-panel-de-administrador\reservas-admin-panel`

**Files:**
- Create: `src/features/users/staff-administrators/contracts/staff-administrators.contract.ts`
- Create: `src/features/users/staff-administrators/contracts/staff-administrators.contract.test.mjs`
- Create: `src/features/users/staff-administrators/services/staff-administrators.service.ts`
- Create: `src/features/users/staff-administrators/hooks/useStaffAdministrators.ts`
- Modify: `package.json`

**Backend authority:** inspect the completed controller/DTO/repository response
contracts under backend `src/**/staff-administrators`; frontend types and URLs
must match them exactly.

**Pure functions required:**

```ts
buildStaffAdministratorQuery(filters)
buildCreateStaffAdministratorPayload(values)
getStaffAdministratorActions(currentId, target, permissions)
canReactivateWithRole(roleId)
```

Creation payload must contain only `firstName`, `lastName`, `email`, optional
phone, `password`, `confirmPassword`, `staffRoleId`; never `dni`, `address`,
`first_name`, `last_name`.

Action decisions must account for:
- current account cannot change own role/suspend/delete;
- only Active can edit/change role/suspend/delete;
- Suspended/Deleted can reactivate;
- permission keys exact:
  update_admin, change_admin_role, suspend_admin, delete_admin,
  reactivate_admin.

**Services:**

Use only `/admin/staff-administrators` and implement list, detail, roles,
create, update, changeRole, suspend, remove (DELETE), reactivate,
getRolePermissions, replaceRolePermissions. Do not catch errors into null and
do not log payloads/errors.

**Query keys:**

- `['staff-administrators', filters]`
- `['staff-administrator', id]`
- `['staff-administrator-roles']`
- `['staff-role-permissions', roleId]`

Hooks must disable ID-dependent queries until ID exists. After create/update/
state/role mutations invalidate list, affected detail and roles. After role
permission replacement invalidate role permissions, staff list and `access`.
No optimistic state or role update.

**TDD:**

Write contract tests first, register in package `npm test`, run RED because
contract absent; implement; run GREEN.

Test query serialization, exact payload, all action states/permissions/self,
and role requirement.

**Commands:**

`npm test`

Focused TypeScript:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --target ES2022 --module ESNext --moduleResolution bundler --jsx react-jsx --strict --skipLibCheck --allowImportingTsExtensions --types vite/client src/features/users/staff-administrators/contracts/staff-administrators.contract.ts src/features/users/staff-administrators/services/staff-administrators.service.ts src/features/users/staff-administrators/hooks/useStaffAdministrators.ts
```

**Constraints:** no install, no unrelated UI changes, no sensitive logs, TDD,
no commit. Preserve auth/session tests.

Write full report in backend SDD workspace as `task-7-report.md`.
