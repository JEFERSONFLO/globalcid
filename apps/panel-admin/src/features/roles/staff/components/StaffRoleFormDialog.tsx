import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import type {
  StaffPermissionModule,
  StaffRoleSummary,
} from "../contracts/staff-roles.contract";
import {
  togglePermission,
  validateStaffRoleForm,
} from "../contracts/staff-role-form.contract";

interface Props {
  open: boolean;
  role: StaffRoleSummary | null;
  catalog: StaffPermissionModule[];
  pending: boolean;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    description: string | null;
    permissionIds: string[];
  }) => Promise<void>;
}

export function StaffRoleFormDialog({
  open,
  role,
  catalog,
  pending,
  onClose,
  onSubmit,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissionIds, setPermissionIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(role?.name ?? "");
    setDescription(role?.description ?? "");
    setPermissionIds([]);
    setError(null);
  }, [open, role]);

  const errors = useMemo(
    () => validateStaffRoleForm({ name, description }),
    [description, name],
  );

  const submit = async () => {
    if (Object.keys(errors).length > 0) return;
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        permissionIds,
      });
    } catch {
      setError("No se pudo guardar el rol. Revisa los datos e inténtalo nuevamente.");
    }
  };

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="md">
      <DialogTitle>{role ? "Editar rol" : "Crear rol personalizado"}</DialogTitle>
      <DialogContent dividers className="space-y-5">
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          autoFocus
          fullWidth
          label="Nombre del rol"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={Boolean(errors.name)}
          helperText={errors.name}
          disabled={pending}
          inputProps={{ maxLength: 60 }}
        />
        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Descripción"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          error={Boolean(errors.description)}
          helperText={errors.description}
          disabled={pending}
          inputProps={{ maxLength: 240 }}
        />

        {!role && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">Permisos iniciales</h3>
              <p className="text-sm opacity-70">
                Puedes crear el rol sin permisos y configurarlos después.
              </p>
            </div>
            {catalog.map((module) => (
              <section key={module.id} className="rounded-lg border p-4">
                <h4 className="font-semibold">{module.name}</h4>
                <div className="grid gap-2 md:grid-cols-2 mt-2">
                  {module.permissions.map((permission) => (
                    <FormControlLabel
                      key={permission.id}
                      control={
                        <Checkbox
                          checked={permissionIds.includes(permission.id)}
                          onChange={() =>
                            setPermissionIds((current) =>
                              togglePermission(current, permission.id),
                            )
                          }
                          disabled={pending}
                        />
                      }
                      label={
                        <span>
                          <span className="block text-sm font-medium">
                            {permission.name}
                          </span>
                          <span className="block text-xs opacity-70">
                            {permission.description}
                          </span>
                        </span>
                      }
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={() => void submit()}
          disabled={pending || Object.keys(errors).length > 0}
        >
          {pending ? "Guardando..." : role ? "Guardar cambios" : "Crear rol"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
