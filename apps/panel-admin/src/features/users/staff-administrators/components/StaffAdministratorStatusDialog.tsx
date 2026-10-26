import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { StaffAdministrator } from "../contracts/staff-administrators.contract";

export type StaffAdministratorStatusAction = "suspend" | "delete";

interface StaffAdministratorStatusDialogProps {
  open: boolean;
  target: StaffAdministrator | null;
  action: StaffAdministratorStatusAction;
  pending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const content = {
  suspend: {
    title: "Suspender administrador",
    verb: "suspender",
    warning:
      "La cuenta perderá acceso al panel hasta que sea reactivada con un rol.",
    button: "Suspender",
    color: "warning" as const,
  },
  delete: {
    title: "Eliminar administrador",
    verb: "eliminar",
    warning:
      "La cuenta quedará eliminada y sus sesiones activas serán revocadas.",
    button: "Eliminar",
    color: "error" as const,
  },
};

export function StaffAdministratorStatusDialog({
  open,
  target,
  action,
  pending,
  onClose,
  onConfirm,
}: StaffAdministratorStatusDialogProps) {
  const copy = content[action];
  const fullName = target
    ? `${target.firstName} ${target.lastName}`.trim()
    : "este administrador";
  const titleId = `staff-administrator-${action}-title`;

  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      aria-labelledby={titleId}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id={titleId}>{copy.title}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          ¿Confirmas que deseas {copy.verb} a {fullName}?
        </DialogContentText>
        <Alert severity={copy.color}>{copy.warning}</Alert>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button
          color={copy.color}
          variant="contained"
          onClick={onConfirm}
          disabled={pending || target?.status !== "Active"}
          aria-label={`Confirmar ${copy.verb} a ${fullName}`}
        >
          {pending ? "Procesando…" : copy.button}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
