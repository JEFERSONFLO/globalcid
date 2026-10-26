### Task 8: Listado y ciclo de vida en frontend

**Frontend root:** `C:\Users\fflor\Desktop\NextBoost\AppReservas\app-reservas-web-panel-de-administrador\reservas-admin-panel`

**Files:**
- Create: `src/features/users/staff-administrators/components/StaffAdministratorStatusDialog.tsx`
- Create: `src/features/users/staff-administrators/components/ReactivateStaffAdministratorDialog.tsx`
- Create: `src/features/users/staff-administrators/components/ChangeStaffRoleDialog.tsx`
- Modify: `src/features/users/admin/pages/AdminPage.tsx`
- Modify: `src/features/users/admin/types/admin.type.ts` only if retained; prefer
  canonical Staff types from Task 7 and remove duplicate type use.
- Modify: `src/routers/routes.tsx` only if needed to preserve route permission
  `view_admin`.

**Required behavior:**

- Server-side page, limit, search, status, roleId using Task 7 hook.
- Render name, email, phone, role, status, lastLogin, createdAt.
- No local simulated deletion/status/bulk actions/avatar updates/export success.
- Actions are derived only through `getStaffAdministratorActions` using
  current StaffAccount ID, target state and `useAccess()` permission keys.
- Suspend/delete require explicit confirmation and real mutation.
- Reactivate dialog requires selected nontechnical role; confirm disabled
  without role.
- Change role only for Active target and selected role.
- Preserve current page/filter state on backend errors and show safe message.
- Status labels: Active→Activo, Suspended→Suspendido, Deleted→Eliminado,
  PENDING→Pendiente, Inactive→Inactivo.
- Do not expose password/OTP.

**TDD before UI production edits:**

Extend Task 7 pure contract tests for:
- self target;
- each status;
- every permission absent/present;
- reactivation without/with role;
- Suspendido excluded (roles service already excludes; UI also rejects exact
  name defensively).

Run RED for at least one missing decision/validation, then implement.

**UI boundaries:**

Use existing MUI/TanStack patterns and accessible button labels. Keep
components focused. Do not introduce a new global design system. Remove
console logs from touched admin UI.

**Commands:**

`npm test`
`.\node_modules\.bin\vite.cmd build`

Focused TS can include the Task 7 files plus AdminPage/dialogs; if importing
the whole app surfaces known unrelated errors, document those separately and
still require Vite build success.

**Constraints:** no installs, no backend changes, no legacy endpoints, no
optimistic mutations, no sensitive logs, TDD, no commit.

Write `task-8-report.md` in backend SDD workspace.
