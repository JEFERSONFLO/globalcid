import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import {
  buildStaffRolePermissionReplacement,
  getStaffRolePermissionImpactText,
  getStaffRolePermissionSelection,
} from "../contracts/staff-administrator-form.contract";
import {
  isAssignableStaffRole,
  type StaffAdministratorRole,
} from "../contracts/staff-administrators.contract";
import {
  useReplaceStaffRolePermissions,
  useStaffRolePermissions,
} from "../hooks/useStaffAdministrators";

interface StaffRolePermissionsDialogProps {
  open: boolean;
  roles: StaffAdministratorRole[];
  rolesLoading: boolean;
  canView: boolean;
  canManage: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function StaffRolePermissionsDialog({
  open,
  roles,
  rolesLoading,
  canView,
  canManage,
  onClose,
  onSaved,
}: StaffRolePermissionsDialogProps) {
  const [roleId, setRoleId] = useState("");
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>(
    [],
  );
  const [saveError, setSaveError] = useState(false);
  const assignableRoles = useMemo(
    () => roles.filter(isAssignableStaffRole),
    [roles],
  );
  const selectedRoleIsAssignable = assignableRoles.some(
    (role) => role.id === roleId,
  );
  const permissionsQuery = useStaffRolePermissions(
    open && canView && selectedRoleIsAssignable ? roleId : undefined,
  );
  const replaceMutation = useReplaceStaffRolePermissions();
  const technicalRoleBlocked =
    permissionsQuery.data?.role.name === "Suspendido";

  useEffect(() => {
    if (open) {
      setRoleId("");
      setSelectedPermissionIds([]);
      setSaveError(false);
    }
  }, [open]);

  useEffect(() => {
    setSaveError(false);
    setSelectedPermissionIds(
      permissionsQuery.data && !technicalRoleBlocked
        ? getStaffRolePermissionSelection(permissionsQuery.data.modules)
        : [],
    );
  }, [permissionsQuery.data, roleId, technicalRoleBlocked]);

  if (!canView) return null;

  const pending = replaceMutation.isPending;
  const closeIfIdle = () => {
    if (!pending) onClose();
  };
  const togglePermission = (permissionId: string) => {
    setSelectedPermissionIds((current) =>
      current.includes(permissionId)
        ? current.filter((id) => id !== permissionId)
        : [...current, permissionId],
    );
  };
  const save = () => {
    if (
      !canManage ||
      !selectedRoleIsAssignable ||
      !permissionsQuery.data ||
      technicalRoleBlocked
    ) {
      return;
    }

    setSaveError(false);
    replaceMutation.mutate(
      {
        roleId,
        payload: buildStaffRolePermissionReplacement(selectedPermissionIds),
      },
      {
        onSuccess: () => {
          onSaved();
          onClose();
        },
        onError: () => setSaveError(true),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={closeIfIdle}
      maxWidth="md"
      fullWidth
      aria-labelledby="staff-role-permissions-title"
    >
      <DialogTitle id="staff-role-permissions-title">
        Permisos por rol Staff
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Alert severity="info">
            Los permisos no pertenecen a una cuenta individual: afectan a todos
            los administradores que comparten el rol seleccionado.
          </Alert>

          <FormControl fullWidth disabled={rolesLoading || pending}>
            <InputLabel id="staff-permissions-role-label">Rol Staff</InputLabel>
            <Select
              labelId="staff-permissions-role-label"
              label="Rol Staff"
              value={roleId}
              onChange={(event) => {
                setRoleId(event.target.value);
                setSelectedPermissionIds([]);
              }}
              inputProps={{ "aria-label": "Rol para gestionar permisos" }}
            >
              {assignableRoles.map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {rolesLoading && (
            <Alert severity="info">Cargando roles disponibles…</Alert>
          )}
          {permissionsQuery.isPending && selectedRoleIsAssignable && (
            <Alert severity="info">Cargando permisos del rol…</Alert>
          )}
          {permissionsQuery.isError && (
            <Alert severity="error">
              No se pudieron cargar los permisos del rol. Inténtalo nuevamente.
            </Alert>
          )}
          {technicalRoleBlocked && (
            <Alert severity="error">
              El rol técnico Suspendido no puede consultarse ni modificarse.
            </Alert>
          )}
          {saveError && (
            <Alert severity="error">
              No se pudieron guardar los permisos. La selección sigue abierta
              para que puedas reintentar.
            </Alert>
          )}

          {permissionsQuery.data && !technicalRoleBlocked && (
            <>
              <Alert severity="warning">
                {getStaffRolePermissionImpactText(permissionsQuery.data)}
              </Alert>
              {!canManage && (
                <Alert severity="info">
                  Puedes consultar la asignación, pero necesitas el permiso
                  manage_admin_permissions para guardarla.
                </Alert>
              )}
              {permissionsQuery.data.modules.map((module) => (
                <Box
                  key={module.id}
                  component="section"
                  aria-labelledby={`staff-permission-module-${module.id}`}
                  sx={{ border: 1, borderColor: "divider", borderRadius: 1, p: 2 }}
                >
                  <Typography
                    id={`staff-permission-module-${module.id}`}
                    variant="subtitle1"
                    fontWeight={600}
                    gutterBottom
                  >
                    {module.name}
                  </Typography>
                  <FormGroup>
                    {module.permissions.map((permission) => (
                      <FormControlLabel
                        key={permission.id}
                        disabled={!canManage || pending}
                        control={
                          <Checkbox
                            checked={selectedPermissionIds.includes(
                              permission.id,
                            )}
                            onChange={() => togglePermission(permission.id)}
                            inputProps={{
                              "aria-label": `${permission.name} (${module.name})`,
                            }}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2">
                              {permission.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {permission.description}
                            </Typography>
                          </Box>
                        }
                      />
                    ))}
                  </FormGroup>
                </Box>
              ))}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeIfIdle} disabled={pending}>
          Cerrar
        </Button>
        <Button
          variant="contained"
          onClick={save}
          disabled={
            !canManage ||
            !selectedRoleIsAssignable ||
            permissionsQuery.isPending ||
            permissionsQuery.isError ||
            !permissionsQuery.data ||
            technicalRoleBlocked ||
            pending
          }
          startIcon={
            pending ? <CircularProgress size={18} color="inherit" /> : undefined
          }
        >
          {pending ? "Guardando permisos…" : "Guardar permisos"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
