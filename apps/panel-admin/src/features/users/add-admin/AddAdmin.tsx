import { ManageAccounts } from "@mui/icons-material";
import { Alert, Box, Button, Container, Stack } from "@mui/material";
import { useMemo, useState } from "react";
import { useAccess } from "../../../hooks/useAccess";
import { CreateStaffAdministratorForm } from "../staff-administrators/components/CreateStaffAdministratorForm";
import { StaffRolePermissionsDialog } from "../staff-administrators/components/StaffRolePermissionsDialog";
import { isAssignableStaffRole } from "../staff-administrators/contracts/staff-administrators.contract";
import { useStaffAdministratorRoles } from "../staff-administrators/hooks/useStaffAdministrators";

const AddAdmin = () => {
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const accessQuery = useAccess();
  const rolesQuery = useStaffAdministratorRoles();
  const permissionKeys = useMemo(
    () =>
      new Set(
        (accessQuery.data?.permissions ?? []).map(
          (permission) => permission.key,
        ),
      ),
    [accessQuery.data?.permissions],
  );
  const roles = useMemo(
    () => (rolesQuery.data ?? []).filter(isAssignableStaffRole),
    [rolesQuery.data],
  );
  const canCreate = permissionKeys.has("add_admin");
  const canViewPermissions = permissionKeys.has("view_permissions");
  const canManagePermissions = permissionKeys.has(
    "manage_admin_permissions",
  );

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {canViewPermissions && (
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="outlined"
              startIcon={<ManageAccounts />}
              onClick={() => setPermissionsOpen(true)}
              disabled={rolesQuery.isPending}
            >
              Gestionar permisos por rol
            </Button>
          </Box>
        )}

        {successMessage && (
          <Alert severity="success" onClose={() => setSuccessMessage("")}>
            {successMessage}
          </Alert>
        )}
        {accessQuery.isError && (
          <Alert severity="error">
            No se pudieron verificar tus permisos. Las acciones permanecen
            deshabilitadas.
          </Alert>
        )}
        {rolesQuery.isError && (
          <Alert severity="error">
            No se pudieron cargar los roles. El formulario está deshabilitado
            temporalmente.
          </Alert>
        )}

        <CreateStaffAdministratorForm
          roles={roles}
          rolesLoading={rolesQuery.isPending || rolesQuery.isError}
          canCreate={canCreate}
          canViewPermissions={canViewPermissions}
          onCreated={() =>
            setSuccessMessage("Administrador Staff creado correctamente.")
          }
        />

        <StaffRolePermissionsDialog
          open={permissionsOpen}
          roles={roles}
          rolesLoading={rolesQuery.isPending}
          canView={canViewPermissions}
          canManage={canManagePermissions}
          onClose={() => setPermissionsOpen(false)}
          onSaved={() =>
            setSuccessMessage("Permisos del rol actualizados correctamente.")
          }
        />
      </Stack>
    </Container>
  );
};

export default AddAdmin;
