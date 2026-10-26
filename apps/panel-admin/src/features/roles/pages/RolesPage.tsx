import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Tooltip,
} from "@mui/material";
import {
  KeyRound,
  Pencil,
  Plus,
  RefreshCcw,
  Repeat2,
  ShieldCheck,
  ToggleLeft,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import type { SnackbarState } from "../../../components/types/SnackbarState";
import { useAccess } from "../../../hooks/useAccess";
import { FilterPanel } from "../../../ui/filter/FilterTable";
import { HeaderSection } from "../../../ui/HeaderSection";
import { SnackbarUI } from "../../../ui/Snack/Snackbar";
import DataTable, { type HeaderItems } from "../../../ui/Tables/DataTable";
import { MasterRoleTransferDialog } from "../staff/components/MasterRoleTransferDialog";
import { StaffRoleFormDialog } from "../staff/components/StaffRoleFormDialog";
import { StaffRolePermissionsDialog } from "../staff/components/StaffRolePermissionsDialog";
import { StaffRoleStatusDialog } from "../staff/components/StaffRoleStatusDialog";
import {
  getStaffRoleActions,
  type StaffRoleStatusFilter,
  type StaffRoleSummary,
} from "../staff/contracts/staff-roles.contract";
import {
  useCreateStaffRole,
  useStaffPermissionCatalog,
  useStaffRoles,
  useToggleStaffRole,
  useUpdateStaffRole,
} from "../staff/hooks/useStaffRoles";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function RolesPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StaffRoleStatusFilter | null>(null);
  const [formRole, setFormRole] = useState<StaffRoleSummary | null | undefined>();
  const [permissionsRole, setPermissionsRole] = useState<StaffRoleSummary | null>(null);
  const [statusRole, setStatusRole] = useState<StaffRoleSummary | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });

  const filters = useMemo(
    () => ({
      page,
      limit,
      search: search || undefined,
      status: status ?? undefined,
    }),
    [limit, page, search, status],
  );
  const rolesQuery = useStaffRoles(filters);
  const accessQuery = useAccess();
  const catalogQuery = useStaffPermissionCatalog(Boolean(formRole === null));
  const createMutation = useCreateStaffRole();
  const updateMutation = useUpdateStaffRole();
  const toggleMutation = useToggleStaffRole();
  const permissions = accessQuery.data?.permissions ?? [];
  const isMasterActor = accessQuery.data?.role.name === "Administrador";
  const canCreate = permissions.some(({ key }) => key === "create_roles");
  const canTransfer =
    isMasterActor &&
    permissions.some(({ key }) => key === "transfer_master_role");

  const showMessage = (
    message: string,
    severity: SnackbarState["severity"] = "success",
  ) => setSnackbar({ open: true, message, severity });

  const closeForm = () => {
    setFormRole(undefined);
    createMutation.reset();
    updateMutation.reset();
  };

  const submitForm = async (values: {
    name: string;
    description: string | null;
    permissionIds: string[];
  }) => {
    if (formRole) {
      await updateMutation.mutateAsync({
        id: formRole.id,
        payload: {
          name: values.name,
          description: values.description,
        },
      });
      showMessage("Rol actualizado correctamente.");
    } else {
      await createMutation.mutateAsync(values);
      showMessage("Rol creado correctamente.");
    }
    closeForm();
  };

  const confirmStatus = async () => {
    if (!statusRole) return;
    try {
      await toggleMutation.mutateAsync({
        id: statusRole.id,
        activate: !statusRole.isActive,
      });
      showMessage(
        statusRole.isActive
          ? "Rol desactivado correctamente."
          : "Rol activado correctamente.",
      );
      setStatusRole(null);
    } catch {
      showMessage("No se pudo cambiar el estado del rol.", "error");
    }
  };

  const columns = useMemo(
    () =>
      [
        {
          label: "Rol",
          key: "name",
          render: (value: string, role: StaffRoleSummary) => (
            <Stack direction="row" spacing={1} alignItems="center">
              <span className="font-semibold">{value}</span>
              {role.isProtected && (
                <Chip size="small" label="Protegido" color="info" />
              )}
            </Stack>
          ),
        },
        {
          label: "Descripción",
          key: "description",
          render: (value: string | null) => value || "—",
        },
        {
          label: "Estado",
          key: "isActive",
          render: (value: boolean) => (
            <Chip
              size="small"
              label={value ? "Activo" : "Inactivo"}
              color={value ? "success" : "default"}
            />
          ),
        },
        { label: "Permisos", key: "permissionCount" },
        { label: "Usuarios", key: "userCount" },
        {
          label: "Actualizado",
          key: "updatedAt",
          render: (value: string) => formatDate(value),
        },
        {
          label: "Acciones",
          key: "id",
          render: (_value: string, role: StaffRoleSummary) => {
            const actions = getStaffRoleActions({
              role,
              permissions,
              isMasterActor,
            });
            return (
              <Stack direction="row" spacing={0.5}>
                {actions.canEdit && (
                  <Tooltip title="Editar información">
                    <IconButton
                      size="small"
                      onClick={() => setFormRole(role)}
                      aria-label={`Editar ${role.name}`}
                    >
                      <Pencil size={17} />
                    </IconButton>
                  </Tooltip>
                )}
                {actions.canManagePermissions && (
                  <Tooltip title="Gestionar permisos">
                    <IconButton
                      size="small"
                      onClick={() => setPermissionsRole(role)}
                      aria-label={`Gestionar permisos de ${role.name}`}
                    >
                      <KeyRound size={17} />
                    </IconButton>
                  </Tooltip>
                )}
                {actions.canToggle && (
                  <Tooltip title={role.isActive ? "Desactivar" : "Activar"}>
                    <IconButton
                      size="small"
                      color={role.isActive ? "warning" : "primary"}
                      onClick={() => setStatusRole(role)}
                      aria-label={`${role.isActive ? "Desactivar" : "Activar"} ${role.name}`}
                    >
                      <ToggleLeft size={18} />
                    </IconButton>
                  </Tooltip>
                )}
                {actions.canTransferMaster && (
                  <Tooltip title="Transferir administración">
                    <IconButton
                      size="small"
                      color="warning"
                      onClick={() => setTransferOpen(true)}
                      aria-label="Transferir administración maestra"
                    >
                      <Repeat2 size={18} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            );
          },
        },
      ] satisfies Array<{
        label: string;
        key: keyof StaffRoleSummary;
        render?: (value: never, row: StaffRoleSummary) => ReactNode;
      }>,
    [isMasterActor, permissions],
  );

  const totals = rolesQuery.data?.totals;

  return (
    <div className="space-y-6">
      <HeaderSection
        title="Roles y permisos"
        description="Gestiona los accesos del equipo administrativo."
        buttonText={canCreate ? "Crear rol" : undefined}
        buttonIcon={canCreate ? <Plus size={18} /> : undefined}
        onButtonClick={canCreate ? () => setFormRole(null) : undefined}
        secondaryButtonText={canTransfer ? "Transferir Administración" : undefined}
        secondaryButtonIcon={canTransfer ? <Repeat2 size={18} /> : undefined}
        onSecondaryButtonClick={canTransfer ? () => setTransferOpen(true) : undefined}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Roles activos", totals?.active ?? 0],
          ["Roles inactivos", totals?.inactive ?? 0],
          ["Personalizados", totals?.custom ?? 0],
          ["Usuarios asignados", totals?.assignedUsers ?? 0],
        ].map(([label, value]) => (
          <Paper key={String(label)} className="p-5" variant="outlined">
            <div className="flex items-center gap-3">
              <ShieldCheck size={21} />
              <div>
                <p className="text-sm opacity-70">{label}</p>
                <p className="text-2xl font-bold">{value}</p>
              </div>
            </div>
          </Paper>
        ))}
      </div>

      <FilterPanel
        searchText={search}
        setSearchText={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchLabel="Buscar por nombre o descripción..."
        filters={[
          {
            key: "status",
            label: "Estado",
            value: status,
            onChange: (value) => {
              setStatus(value);
              setPage(1);
            },
            options: [
              { label: "Activo", value: "active" as const },
              { label: "Inactivo", value: "inactive" as const },
            ],
          },
        ]}
        showExport={false}
      />

      {rolesQuery.isError && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshCcw size={16} />}
              onClick={() => void rolesQuery.refetch()}
            >
              Reintentar
            </Button>
          }
        >
          No se pudo cargar el listado. Los filtros se conservaron.
        </Alert>
      )}

      <Box>
        <DataTable
          data={rolesQuery.data?.items ?? []}
          meta={
            rolesQuery.data
              ? {
                  total: rolesQuery.data.pagination.total,
                  page: rolesQuery.data.pagination.page,
                  limit: rolesQuery.data.pagination.limit,
                  lastPage: rolesQuery.data.pagination.totalPages,
                }
              : undefined
          }
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          isLoading={rolesQuery.isPending}
          headerLabel={columns as HeaderItems[]}
          labelLoading="Cargando roles..."
        />
      </Box>

      <StaffRoleFormDialog
        open={formRole !== undefined}
        role={formRole ?? null}
        catalog={catalogQuery.data ?? []}
        pending={createMutation.isPending || updateMutation.isPending}
        onClose={closeForm}
        onSubmit={submitForm}
      />
      <StaffRolePermissionsDialog
        open={Boolean(permissionsRole)}
        role={permissionsRole}
        onClose={() => setPermissionsRole(null)}
        onSuccess={(message) => showMessage(message)}
        onError={(message) => showMessage(message, "error")}
      />
      <StaffRoleStatusDialog
        open={Boolean(statusRole)}
        role={statusRole}
        pending={toggleMutation.isPending}
        onClose={() => setStatusRole(null)}
        onConfirm={() => void confirmStatus()}
      />
      <MasterRoleTransferDialog
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        onError={(message) => showMessage(message, "error")}
      />
      <SnackbarUI
        {...snackbar}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
      />
    </div>
  );
}
