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
import type { StaffRoleSummary } from "../contracts/staff-roles.contract";
import {
  countPermissionChanges,
  toggleModulePermissions,
  togglePermission,
} from "../contracts/staff-role-form.contract";
import {
  useReplaceStaffRolePermissions,
  useStaffPermissionCatalog,
  useStaffRole,
} from "../hooks/useStaffRoles";

interface Props {
  open: boolean;
  role: StaffRoleSummary | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function StaffRolePermissionsDialog({
  open,
  role,
  onClose,
  onSuccess,
  onError,
}: Props) {
  const detailQuery = useStaffRole(open ? role?.id : undefined);
  const catalogQuery = useStaffPermissionCatalog(open);
  const mutation = useReplaceStaffRolePermissions();
  const [search, setSearch] = useState("");
  const [initialIds, setInitialIds] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (
      !open ||
      detailQuery.isFetching ||
      catalogQuery.isFetching ||
      !detailQuery.data ||
      !catalogQuery.data
    ) return;
    const assigned = detailQuery.data.modules.flatMap((module) =>
      module.permissions.filter((permission) => permission.assigned).map(({ id }) => id),
    );
    setInitialIds(assigned);
    setSelectedIds(assigned);
  }, [
    catalogQuery.data,
    catalogQuery.isFetching,
    detailQuery.data,
    detailQuery.isFetching,
    open,
  ]);

  const modules = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (catalogQuery.data ?? [])
      .map((module) => ({
        ...module,
        permissions: module.permissions.filter((permission) =>
          !term ||
          permission.name.toLowerCase().includes(term) ||
          permission.key.toLowerCase().includes(term),
        ),
      }))
      .filter((module) => module.permissions.length > 0);
  }, [catalogQuery.data, search]);
  const changes = countPermissionChanges(initialIds, selectedIds);
  const loading =
    detailQuery.isPending ||
    detailQuery.isFetching ||
    catalogQuery.isPending ||
    catalogQuery.isFetching;

  const save = async () => {
    if (!role || loading) return;
    try {
      const result = await mutation.mutateAsync({
        id: role.id,
        permissionIds: selectedIds,
      });
      mutation.reset();
      onSuccess(
        `Permisos actualizados. Se cerraron ${result.revokedSessions} sesiones.`,
      );
      onClose();
    } catch {
      onError("No se pudieron actualizar los permisos.");
    }
  };

  return (
    <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="lg">
      <DialogTitle>Permisos de {role?.name}</DialogTitle>
      <DialogContent dividers className="space-y-4">
        {role && role.userCount > 0 && (
          <Alert severity="warning">
            Guardar cambios cerrará las sesiones de los {role.userCount} usuarios asignados.
          </Alert>
        )}
        {(detailQuery.isError || catalogQuery.isError) && (
          <Alert severity="error">No se pudieron cargar los permisos.</Alert>
        )}
        <TextField
          fullWidth
          size="small"
          label="Buscar permiso"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          disabled={loading || mutation.isPending}
        />
        {modules.map((module) => {
          const ids = module.permissions.map(({ id }) => id);
          const allSelected = ids.every((id) => selectedIds.includes(id));
          return (
            <section key={module.id} className="rounded-lg border p-4">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={allSelected}
                    onChange={(_event, checked) =>
                      setSelectedIds((current) =>
                        toggleModulePermissions(current, ids, checked),
                      )
                    }
                    disabled={loading || mutation.isPending}
                  />
                }
                label={<strong>{module.name}</strong>}
              />
              <div className="grid gap-2 md:grid-cols-2">
                {module.permissions.map((permission) => (
                  <FormControlLabel
                    key={permission.id}
                    control={
                      <Checkbox
                        checked={selectedIds.includes(permission.id)}
                        onChange={() =>
                          setSelectedIds((current) =>
                            togglePermission(current, permission.id),
                          )
                        }
                        disabled={loading || mutation.isPending}
                      />
                    }
                    label={
                      <span>
                        <span className="block text-sm font-medium">{permission.name}</span>
                        <span className="block text-xs opacity-70">{permission.description}</span>
                      </span>
                    }
                  />
                ))}
              </div>
            </section>
          );
        })}
      </DialogContent>
      <DialogActions>
        <span className="mr-auto text-sm opacity-70">
          {changes.total} cambios ({changes.added} añadidos, {changes.removed} retirados)
        </span>
        <Button onClick={onClose} disabled={mutation.isPending}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={() => void save()}
          disabled={loading || mutation.isPending || changes.total === 0}
        >
          {mutation.isPending ? "Guardando..." : "Guardar permisos"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
