import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import {
  isAssignableStaffRole,
  type StaffAdministrator,
  type StaffAdministratorRole,
} from "../contracts/staff-administrators.contract";

interface ChangeStaffRoleDialogProps {
  open: boolean;
  target: StaffAdministrator | null;
  roles: StaffAdministratorRole[];
  rolesLoading: boolean;
  pending: boolean;
  onClose: () => void;
  onConfirm: (roleId: string) => void;
}

export function ChangeStaffRoleDialog({
  open,
  target,
  roles,
  rolesLoading,
  pending,
  onClose,
  onConfirm,
}: ChangeStaffRoleDialogProps) {
  const [roleId, setRoleId] = useState("");
  const assignableRoles = useMemo(
    () => roles.filter(isAssignableStaffRole),
    [roles],
  );

  useEffect(() => {
    if (open) setRoleId("");
  }, [open, target?.id]);

  const selectedRoleIsValid = assignableRoles.some(
    (role) => role.id === roleId && role.id !== target?.role.id,
  );
  const fullName = target
    ? `${target.firstName} ${target.lastName}`.trim()
    : "el administrador";

  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      aria-labelledby="change-staff-role-title"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="change-staff-role-title">Cambiar rol</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 3 }}>
          Selecciona el nuevo rol para {fullName}.
        </DialogContentText>
        <FormControl fullWidth disabled={rolesLoading || pending}>
          <InputLabel id="change-role-label">Nuevo rol</InputLabel>
          <Select
            labelId="change-role-label"
            label="Nuevo rol"
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            inputProps={{ "aria-label": "Nuevo rol del administrador" }}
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
            pending ||
            rolesLoading ||
            target?.status !== "Active" ||
            !selectedRoleIsValid
          }
          aria-label={`Confirmar cambio de rol de ${fullName}`}
        >
          {pending ? "Guardando…" : "Cambiar rol"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
