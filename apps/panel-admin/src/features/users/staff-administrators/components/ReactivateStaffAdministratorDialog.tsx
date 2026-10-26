import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import {
  canReactivateWithRole,
  isAssignableStaffRole,
  type StaffAdministrator,
  type StaffAdministratorRole,
} from "../contracts/staff-administrators.contract";

interface ReactivateStaffAdministratorDialogProps {
  open: boolean;
  target: StaffAdministrator | null;
  roles: StaffAdministratorRole[];
  rolesLoading: boolean;
  pending: boolean;
  onClose: () => void;
  onConfirm: (roleId: string) => void;
}

export function ReactivateStaffAdministratorDialog({
  open,
  target,
  roles,
  rolesLoading,
  pending,
  onClose,
  onConfirm,
}: ReactivateStaffAdministratorDialogProps) {
  const [roleId, setRoleId] = useState("");
  const assignableRoles = useMemo(
    () => roles.filter(isAssignableStaffRole),
    [roles],
  );

  useEffect(() => {
    if (open) setRoleId("");
  }, [open, target?.id]);

  const targetCanReactivate =
    target?.status === "Suspended" || target?.status === "Deleted";
  const hasValidRole =
    canReactivateWithRole(roleId) &&
    assignableRoles.some((role) => role.id === roleId);
  const fullName = target
    ? `${target.firstName} ${target.lastName}`.trim()
    : "el administrador";

  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      aria-labelledby="reactivate-staff-administrator-title"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="reactivate-staff-administrator-title">
        Reactivar administrador
      </DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 3 }}>
          Selecciona el rol no técnico que tendrá {fullName} al reactivar su
          cuenta.
        </Alert>
        <FormControl fullWidth disabled={rolesLoading || pending}>
          <InputLabel id="reactivate-role-label">Rol</InputLabel>
          <Select
            labelId="reactivate-role-label"
            label="Rol"
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            inputProps={{ "aria-label": "Rol para reactivar administrador" }}
          >
            {assignableRoles.map((role) => (
              <MenuItem key={role.id} value={role.id}>
                {role.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => onConfirm(roleId)}
          disabled={
            pending || rolesLoading || !targetCanReactivate || !hasValidRole
          }
          aria-label={`Confirmar reactivación de ${fullName}`}
        >
          {pending ? "Reactivando…" : "Reactivar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
