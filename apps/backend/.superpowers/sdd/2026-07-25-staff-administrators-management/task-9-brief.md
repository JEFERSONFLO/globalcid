### Task 9: Formulario Staff y permisos por rol

**Frontend root:** `C:\Users\fflor\Desktop\NextBoost\AppReservas\app-reservas-web-panel-de-administrador\reservas-admin-panel`

**Files:**
- Create: `src/features/users/staff-administrators/components/CreateStaffAdministratorForm.tsx`
- Create: `src/features/users/staff-administrators/components/StaffRolePermissionsDialog.tsx`
- Modify: `src/features/users/add-admin/AddAdmin.tsx`
- Delete old direct-account permission/form files after migration:
  - `components/PermissionAssigner.tsx`
  - `form/initialValues.ts`
  - `form/sections.tsx`
  - `form/validationSchema.ts`
  - `services/admin.service.ts`
  - `hook/useAdmin.ts`
  - `types/admins.types.ts`

**Creation form:**

Exact fields: firstName, lastName, email, phone optional, password,
confirmPassword, staffRoleId. No DNI/address/snake_case.

- Formik/Yup already installed; no dependency.
- Password policy matches backend.
- Role required, selectable from active nontechnical options.
- Selecting a role loads/displays its permission preview.
- Submit through Task 7 hook.
- Success shows safe confirmation and `resetForm()` so email/password are gone.
- Backend field/global errors displayed safely; never console log payload/error.
- Disable while roles loading/submitting.

**Role permissions dialog:**

- Available only when actor has `view_permissions`; save requires
  `manage_admin_permissions`.
- Select role from nontechnical options.
- Load modules response, group/display permissions and assigned state.
- Show `affectedActiveAccounts` warning before save.
- PUT complete selected permission ID list, including empty list.
- Never accept/render `Suspendido`; defensive block exact name.
- On success show safe feedback and rely on Task 7 invalidations.
- Clearly state permissions affect every admin sharing role.

**TDD first:**

Extend pure contract tests or add a focused pure form contract for:
- exact creation payload;
- backend password/phone validation policy;
- role required;
- sensitive reset policy after successful create;
- role-permission impact text/selection contract;
- no direct account permission payload (`accountId`) anywhere.

Observe RED for missing policy/helper before production component.

**Retire old frontend:**

After new AddAdmin composition works, delete all old files/imports. Confirm:

```powershell
rg -n "admin/user/create/admin|admin/user/assign/permissions|admin/user/admins/permissions|PermissionAssigner|accountId.*permissionIds" src/features/users
```

Expected zero matches.

**Commands:**

`npm test`
Focused strict TypeScript including Task 7 files, AddAdmin and both components.
`.\node_modules\.bin\vite.cmd build`

**Constraints:** no installs/backend changes/legacy endpoints/sensitive logs;
TDD; preserve list page; no commit.

Write report `task-9-report.md` in backend SDD workspace.
