import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  type ChipProps,
} from "@mui/material";
import { RefreshCcw, RotateCcw, ShieldBan, Trash2, UserRoundCog } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import type { SnackbarState } from "../../../../components/types/SnackbarState";
import { useAccess } from "../../../../hooks/useAccess";
import { FilterPanel } from "../../../../ui/filter/FilterTable";
import { HeaderSection } from "../../../../ui/HeaderSection";
import { SnackbarUI } from "../../../../ui/Snack/Snackbar";
import DataTable, {
  type HeaderItems,
} from "../../../../ui/Tables/DataTable";
import { userMe as useUserMe } from "../../../Perfil/hook/useUserMe";
import { ChangeStaffRoleDialog } from "../../staff-administrators/components/ChangeStaffRoleDialog";
import { ReactivateStaffAdministratorDialog } from "../../staff-administrators/components/ReactivateStaffAdministratorDialog";
import {
  StaffAdministratorStatusDialog,
  type StaffAdministratorStatusAction,
} from "../../staff-administrators/components/StaffAdministratorStatusDialog";
import {
  getStaffAdministratorActionsForProfile,
  isAssignableStaffRole,
  type StaffAdministrator,
  type StaffAdministratorStatus,
} from "../../staff-administrators/contracts/staff-administrators.contract";
import {
  useChangeStaffAdministratorRole,
  useReactivateStaffAdministrator,
  useRemoveStaffAdministrator,
  useStaffAdministratorRoles,
  useStaffAdministrators,
  useSuspendStaffAdministrator,
} from "../../staff-administrators/hooks/useStaffAdministrators";

const STATUS_LABELS: Record<StaffAdministratorStatus, string> = {
  Active: "Activo",
  Suspended: "Suspendido",
  Deleted: "Eliminado",
  PENDING: "Pendiente",
  Inactive: "Inactivo",
};

const STATUS_COLORS: Record<
  StaffAdministratorStatus,
  NonNullable<ChipProps["color"]>
> = {
  Active: "success",
  Suspended: "warning",
  Deleted: "error",
  PENDING: "info",
  Inactive: "default",
};

function formatDate(value: string | null, includeTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return includeTime ? date.toLocaleString() : date.toLocaleDateString();
}

export default function AdminPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StaffAdministratorStatus | null>(null);
  const [roleId, setRoleId] = useState<string | null>(null);
  const [statusDialog, setStatusDialog] = useState<{
    target: StaffAdministrator;
    action: StaffAdministratorStatusAction;
  } | null>(null);
  const [reactivateTarget, setReactivateTarget] =
    useState<StaffAdministrator | null>(null);
  const [changeRoleTarget, setChangeRoleTarget] =
    useState<StaffAdministrator | null>(null);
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
      roleId: roleId ?? undefined,
    }),
    [limit, page, roleId, search, status],
  );
  const administratorsQuery = useStaffAdministrators(filters);
  const rolesQuery = useStaffAdministratorRoles();
  const accessQuery = useAccess();
  const profileQuery = useUserMe();
  const suspendMutation = useSuspendStaffAdministrator();
  const removeMutation = useRemoveStaffAdministrator();
  const reactivateMutation = useReactivateStaffAdministrator();
  const changeRoleMutation = useChangeStaffAdministratorRole();

  const roles = useMemo(
    () => (rolesQuery.data ?? []).filter(isAssignableStaffRole),
    [rolesQuery.data],
  );
  const permissions = accessQuery.data?.permissions ?? [];
  const profileLoading = profileQuery.isPending || profileQuery.isFetching;

  const showSuccess = (message: string) =>
    setSnackbar({ open: true, message, severity: "success" });
  const showMutationError = () =>
    setSnackbar({
      open: true,
      message:
        "No se pudo completar la acción. Los filtros y la página se conservaron.",
      severity: "error",
    });

  const confirmStatusChange = async () => {
    if (!statusDialog) return;
    const { target, action } = statusDialog;

    try {
      if (action === "suspend") {
        await suspendMutation.mutateAsync(target.id);
        showSuccess("Administrador suspendido correctamente.");
      } else {
        await removeMutation.mutateAsync(target.id);
        showSuccess("Administrador eliminado correctamente.");
      }
      setStatusDialog(null);
    } catch {
      showMutationError();
    }
  };

  const confirmReactivate = async (selectedRoleId: string) => {
    if (!reactivateTarget) return;
    try {
      await reactivateMutation.mutateAsync({
        id: reactivateTarget.id,
        payload: { staffRoleId: selectedRoleId },
      });
      setReactivateTarget(null);
      showSuccess("Administrador reactivado correctamente.");
    } catch {
      showMutationError();
    }
  };

  const confirmRoleChange = async (selectedRoleId: string) => {
    if (!changeRoleTarget || changeRoleTarget.status !== "Active") return;
    try {
      await changeRoleMutation.mutateAsync({
        id: changeRoleTarget.id,
        payload: { staffRoleId: selectedRoleId },
      });
      setChangeRoleTarget(null);
      showSuccess("Rol actualizado correctamente.");
    } catch {
      showMutationError();
    }
  };

  const columns = useMemo(
    () =>
      [
        {
          label: "",
          key: "avatar",
          render: (value: string | null, row: StaffAdministrator) => (
            <Avatar
              src={value ?? undefined}
              alt={`${row.firstName} ${row.lastName}`.trim()}
            />
          ),
        },
        {
          label: "Nombre",
          key: "firstName",
          render: (_value: string, row: StaffAdministrator) =>
            `${row.firstName} ${row.lastName}`.trim(),
        },
        { label: "Email", key: "email" },
        {
          label: "Teléfono",
          key: "phone",
          render: (value: string | null) => value || "—",
        },
        {
          label: "Rol",
          key: "role",
          render: (_value: StaffAdministrator["role"], row: StaffAdministrator) =>
            row.role.name,
        },
        {
          label: "Estado",
          key: "status",
          render: (value: StaffAdministratorStatus) => (
            <Chip
              label={STATUS_LABELS[value]}
              color={STATUS_COLORS[value]}
              size="small"
            />
          ),
        },
        {
          label: "Último acceso",
          key: "lastLogin",
          render: (value: string | null) => formatDate(value, true),
        },
        {
          label: "Creado",
          key: "createdAt",
          render: (value: string) => formatDate(value),
        },
        {
          label: "Acciones",
          key: "id",
          render: (_value: string, row: StaffAdministrator) => {
            const actions = getStaffAdministratorActionsForProfile(
              {
                profile: profileQuery.data,
                loading: profileLoading,
                failed: profileQuery.isError,
              },
              row,
              permissions,
            );

            return (
              <Stack direction="row" spacing={0.5}>
                {actions.canChangeRole && (
                  <Tooltip title="Cambiar rol">
                    <IconButton
                      size="small"
                      onClick={() => setChangeRoleTarget(row)}
                      aria-label={`Cambiar rol de ${row.firstName} ${row.lastName}`}
                    >
                      <UserRoundCog size={18} />
                    </IconButton>
                  </Tooltip>
                )}
                {actions.canSuspend && (
                  <Tooltip title="Suspender">
                    <IconButton
                      size="small"
                      color="warning"
                      onClick={() =>
                        setStatusDialog({ target: row, action: "suspend" })
                      }
                      aria-label={`Suspender a ${row.firstName} ${row.lastName}`}
                    >
                      <ShieldBan size={18} />
                    </IconButton>
                  </Tooltip>
                )}
                {actions.canDelete && (
                  <Tooltip title="Eliminar">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() =>
                        setStatusDialog({ target: row, action: "delete" })
                      }
                      aria-label={`Eliminar a ${row.firstName} ${row.lastName}`}
                    >
                      <Trash2 size={18} />
                    </IconButton>
                  </Tooltip>
                )}
                {actions.canReactivate && (
                  <Tooltip title="Reactivar">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => setReactivateTarget(row)}
                      aria-label={`Reactivar a ${row.firstName} ${row.lastName}`}
                    >
                      <RotateCcw size={18} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            );
          },
        },
      ] satisfies Array<{
        label: string;
        key: keyof StaffAdministrator;
        render?: (value: never, row: StaffAdministrator) => ReactNode;
      }>,
    [permissions, profileLoading, profileQuery.data, profileQuery.isError],
  );

  return (
    <div className="space-y-6">
      <HeaderSection
        title="Gestión de Administradores"
        description="Administra las cuentas Staff, sus roles y su ciclo de vida."
      />

      <FilterPanel
        searchText={search}
        setSearchText={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchLabel="Buscar por nombre o email..."
        filters={[
          {
            key: "roleId",
            label: "Rol",
            value: roleId,
            onChange: (value) => {
              setRoleId(value);
              setPage(1);
            },
            options: roles.map((role) => ({
              label: role.name,
              value: role.id,
            })),
          },
          {
            key: "status",
            label: "Estado",
            value: status,
            onChange: (value) => {
              setStatus(value);
              setPage(1);
            },
            options: Object.entries(STATUS_LABELS).map(([value, label]) => ({
              label,
              value: value as StaffAdministratorStatus,
            })),
          },
        ]}
        showExport={false}
      />

      {profileLoading && !profileQuery.isError && (
        <Alert severity="info">
          Identificando la cuenta actual. Las acciones permanecen
          deshabilitadas temporalmente.
        </Alert>
      )}

      {profileQuery.isError && (
        <Alert
          severity="warning"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshCcw size={16} />}
              onClick={() => void profileQuery.refetch()}
              aria-label="Reintentar identificar la cuenta actual"
            >
              Reintentar
            </Button>
          }
        >
          No se pudo identificar la cuenta actual. Las acciones permanecen
          deshabilitadas por seguridad.
        </Alert>
      )}

      {administratorsQuery.isError && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshCcw size={16} />}
              onClick={() => void administratorsQuery.refetch()}
              aria-label="Reintentar cargar administradores"
            >
              Reintentar
            </Button>
          }
        >
          No se pudo cargar el listado. La página y los filtros se conservaron.
        </Alert>
      )}

      {rolesQuery.isError && (
        <Alert severity="warning">
          No se pudieron cargar los roles. Los filtros y cambios de rol no están
          disponibles temporalmente.
        </Alert>
      )}

      <Box>
        <DataTable
          data={administratorsQuery.data?.data ?? []}
          meta={administratorsQuery.data?.meta}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
          isLoading={administratorsQuery.isPending}
          headerLabel={columns as HeaderItems[]}
          labelLoading="Cargando administradores..."
        />
      </Box>

      <StaffAdministratorStatusDialog
        open={Boolean(statusDialog)}
        target={statusDialog?.target ?? null}
        action={statusDialog?.action ?? "suspend"}
        pending={suspendMutation.isPending || removeMutation.isPending}
        onClose={() => setStatusDialog(null)}
        onConfirm={() => void confirmStatusChange()}
      />
      <ReactivateStaffAdministratorDialog
        open={Boolean(reactivateTarget)}
        target={reactivateTarget}
        roles={roles}
        rolesLoading={rolesQuery.isPending}
        pending={reactivateMutation.isPending}
        onClose={() => setReactivateTarget(null)}
        onConfirm={(selectedRoleId) => void confirmReactivate(selectedRoleId)}
      />
      <ChangeStaffRoleDialog
        open={Boolean(changeRoleTarget)}
        target={changeRoleTarget}
        roles={roles}
        rolesLoading={rolesQuery.isPending}
        pending={changeRoleMutation.isPending}
        onClose={() => setChangeRoleTarget(null)}
        onConfirm={(selectedRoleId) => void confirmRoleChange(selectedRoleId)}
      />

      <SnackbarUI
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        sx={{ width: "100%" }}
      />
    </div>
  );
}
