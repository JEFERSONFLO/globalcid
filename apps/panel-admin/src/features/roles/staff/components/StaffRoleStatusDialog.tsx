import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import type { StaffRoleSummary } from "../contracts/staff-roles.contract";

interface Props {
  open: boolean;
  role: StaffRoleSummary | null;
  pending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function StaffRoleStatusDialog({
  open,
  role,
  pending,
  onClose,
  onConfirm,
}: Props) {
  const activating = role ? !role.isActive : false;
  const blocked = Boolean(role?.isActive && role.userCount > 0);

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{activating ? "Activar rol" : "Desactivar rol"}</DialogTitle>
      <DialogContent dividers>
        {blocked ? (
          <Alert severity="warning">
            Este rol tiene {role?.userCount} usuarios asignados. Reasígnalos antes de desactivarlo.
          </Alert>
        ) : (
          <p>
            ¿Confirmas que deseas {activating ? "activar" : "desactivar"} el rol
            {" "}<strong>{role?.name}</strong>?
          </p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>Cancelar</Button>
        <Button
          color={activating ? "primary" : "warning"}
          variant="contained"
          onClick={onConfirm}
          disabled={pending || blocked}
        >
          {pending ? "Procesando..." : activating ? "Activar" : "Desactivar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
