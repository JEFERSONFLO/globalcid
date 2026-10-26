import { People } from "@mui/icons-material";
import { Box, Chip, CircularProgress, IconButton, Menu, MenuItem, Tooltip, useTheme } from "@mui/material";
import { Check, Edit, LayoutDashboard, SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useMe } from "../../../hooks/useUsersMe";
import { usePermissions } from "../../../helpers/usePermissions";
import { useAccess } from "../../../hooks/useAccess";
import { FilterPanel } from "../../../ui/filter/FilterTable";
import { HeaderSection } from "../../../ui/HeaderSection";
import { SnackbarUI } from "../../../ui/Snack/Snackbar";
import DataTable, { type HeaderItems } from "../../../ui/Tables/DataTable";
import { getUserTypeFromCookie, type UserType } from "../../../utils/cookies";
import { useBuses, useRoutes, useSetBusStatus } from "../hook/useBuses";
import { AddVehicleModal } from "../modals/AddVehicleModal";
import { AddVehicleIndependienteModal } from "../modals/Independiente/AddVehicleIndependienteModal";
import { ViewBusModal } from "../modals/ServicesModal";
import { ViewLayoutModal } from "../modals/ViewLayoutModal";
import type { Bus, StatusBus } from "../types/Bus.type";

const BUS_STATES: ReadonlyArray<{
  value: StatusBus;
  label: string;
  color: "success.main" | "text.secondary" | "warning.main";
  chipColor: "success" | "default" | "warning";
}> = [
  { value: "ACTIVE", label: "Activo", color: "success.main", chipColor: "success" },
  { value: "INACTIVE", label: "Inactivo", color: "text.secondary", chipColor: "default" },
  { value: "MAINTENANCE", label: "Mantenimiento", color: "warning.main", chipColor: "warning" },
];

export default function BusesPage() {
    const theme = useTheme();
  const { data: me, isLoading: loadingMe } = useMe();
  const { permissions } = usePermissions();
  const { isLoading: loadingAccess } = useAccess();
  const isAdmin = me?.role?.name === 'ADMIN';
  const canView = isAdmin || permissions.has('view_buses');
  const canCreate = isAdmin || permissions.has('create_buses');
  const canEdit = isAdmin || permissions.has('update_buses');
  const canChangeStatus = isAdmin || permissions.has('change_status_buses');
  const canManageServices = isAdmin || permissions.has('manage_bus_services');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const { data: buses, isLoading, isError, refetch } = useBuses(page, limit, undefined, canView);

  const { data: routeOptions } = useRoutes("RESERVED");
  const [vehicleDialogOpen, setVehicleDialogOpen] = useState(false);
  const [openIndependentModal, setOpenIndependentModal] = useState(false);
  const [openDetailsModal, setOpenDetailsModal] = useState(false);
  const [openLayoutModal, setOpenLayoutModal] = useState(false);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [statusMenu, setStatusMenu] = useState<{
    anchorEl: HTMLElement;
    bus: Bus;
  } | null>(null);
  const userType: UserType | null = getUserTypeFromCookie();
  const [searchText, setSearchText] = useState("");
  const handleOpenIndependentModal = () => { if (canCreate) setOpenIndependentModal(true); };
  const handleCloseIndependentModal = () => setOpenIndependentModal(false);

  const handleOpenVehicleModal = () => { if (canCreate) setVehicleDialogOpen(true); };
  const handleCloseVehicleModal = () => setVehicleDialogOpen(false);


  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "warning" | "info",
  });
  const { mutate: setBusStatus, isPending: updatingBusStatus } = useSetBusStatus(setSnackbar);
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleViewDetails = (bus: Bus) => {
    setSelectedBus(bus);
    setOpenDetailsModal(true);
  };
  const handleViewLayout = (bus: Bus) => {
    setSelectedBus(bus);
    setOpenLayoutModal(true);
  };
  const data = [
    {
      label: "Placa",
      key: "plate",
      render: (_, row) => (
        <Chip
          label={row.plate}
          variant="outlined"
          color="primary"
          size="small"
        />
      ),
    },
    {
      label: "Modelo",
      key: "model",
    },
    {
      label: "Capacidad",
      key: "seatsTotal",
      render: (_, row) => (
        <div className="">
          <People sx={{ mr: 1, fontSize: 16, color: "text.secondary" }} />
          {row.seatsTotal} pasajeros
        </div>
      ),
    },
    {
      label: "Estado",
      key: "status",
      render: (_, row) => (
        <div className="">
          <Chip
            label={BUS_STATES.find((item) => item.value === row.status)?.label ?? row.status}
            color={BUS_STATES.find((item) => item.value === row.status)?.chipColor ?? "default"}
            variant="outlined"
            size="small"
          />
        </div>
      ),
    },
    {
      label: "Tipo",
      key: "type",
    },
    {
      label: "Ruta",
      key: "route",
    },
    {
      label: "Acciones",
      key: "id",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          {/*  */}
          <button
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Layout"
            style={{
              backgroundColor: theme.palette.info.main + "20",
              color: theme.palette.info.main,
            }}
            onClick={() => {
              handleViewLayout(row);
            }}
          >
            <LayoutDashboard size={18} color="blue" />
          </button>
          {/*  */}
          <button
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Editar"
            style={{
              backgroundColor: theme.palette.info.main + "20",
              color: theme.palette.info.main,
            }}
            onClick={() => {
              handleViewDetails(row);
            }}
          >
            <Edit size={18} color="green" />
          </button>
          {canChangeStatus && (
            <Tooltip title="Cambiar estado">
              <span>
                <IconButton
                  size="small"
                  aria-label={`Cambiar estado del bus ${row.plate}`}
                  aria-haspopup="menu"
                  disabled={updatingBusStatus}
                  onClick={(event) => setStatusMenu({ anchorEl: event.currentTarget, bus: row })}
                  sx={{
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    color: "text.primary",
                    p: 1,
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <SlidersHorizontal size={18} />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </div>
      ),
    },
  ] satisfies Array<{
    label: string;
    key: keyof Bus | "terminal.name";
    render?: (value: any, row: any) => ReactNode;
  }>;
  const filteredBuses = buses?.data?.filter((bus) => {
    const model = bus.model?.toLowerCase() || "";
    const plate = bus.plate?.toLowerCase() || "";
    const search = searchText.toLowerCase();

    return model.includes(search) || plate.includes(search);
  });
  const headers: HeaderItems[] = data;
  if (isLoading || loadingMe || loadingAccess) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!canView) {
    return <div className="p-6" role="alert">Acceso denegado: no tienes el permiso view_buses.</div>;
  }
  if (isError) {
    return <div className="p-6" role="alert">No se pudo consultar el listado de buses.</div>;
  }

  return (
    <div
      className="p-6 space-y-6"
      style={{ color: theme.palette.text.primary }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <HeaderSection
          title="Gestión de Vehículos"
          actions={
            !canCreate ? null : userType === "INDEPENDIENTE" ? (
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white"
                style={{ backgroundColor: theme.palette.primary.main }}
                onClick={handleOpenIndependentModal}
              >
                Registrar vehículo independiente
              </button>
            ) : (
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white"
                style={{ backgroundColor: theme.palette.primary.main }}
                onClick={handleOpenVehicleModal}
              >
                Nuevo Vehículo
              </button>
            )
          }
        />

        <FilterPanel
          searchText={searchText}
          setSearchText={setSearchText}
          searchLabel="Buscar"
          filters={[]}
          showExport={false}
        />
        <DataTable
          isLoading={isLoading}
          labelLoading="carando items..."
          headerLabel={headers}
          data={filteredBuses ?? []}
          meta={buses?.meta}
          page={page}
          limit={limit}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
        <Menu
          anchorEl={statusMenu?.anchorEl ?? null}
          open={Boolean(statusMenu)}
          onClose={() => setStatusMenu(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          {BUS_STATES.map((item) => (
            <MenuItem
              key={item.value}
              selected={statusMenu?.bus.status === item.value}
              disabled={updatingBusStatus || statusMenu?.bus.status === item.value}
              onClick={() => {
                if (statusMenu && statusMenu.bus.status !== item.value) {
                  setBusStatus({ id: statusMenu.bus.id, status: item.value });
                }
                setStatusMenu(null);
              }}
              sx={{ display: "flex", gap: 1.5, minWidth: 180, fontSize: 14 }}
            >
              <Box component="span" sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: item.color }} />
              <Box component="span" sx={{ flexGrow: 1 }}>{item.label}</Box>
              {statusMenu?.bus.status === item.value && <Check size={16} aria-hidden="true" />}
            </MenuItem>
          ))}
        </Menu>
        <ViewBusModal
          open={openDetailsModal}
          onClose={() => setOpenDetailsModal(false)}
          selectedBus={selectedBus}
          onRefresh={refetch}
          canEdit={canEdit}
          canManageServices={canManageServices}
        />
        <ViewLayoutModal
          open={openLayoutModal}
          onClose={() => setOpenLayoutModal(false)}
          selectedBus={selectedBus!}
        />

        <AddVehicleModal
          open={vehicleDialogOpen && canCreate}
          onClose={handleCloseVehicleModal}
          routes={routeOptions!}
        />

        <AddVehicleIndependienteModal
          open={openIndependentModal && canCreate}
          onClose={handleCloseIndependentModal}
          routes={routeOptions!}
        />
      </div>
      <SnackbarUI
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        sx={{ width: "100%" }}
      />
    </div>
  );
}
