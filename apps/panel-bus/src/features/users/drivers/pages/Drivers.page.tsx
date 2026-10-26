// src/pages/DriversPage.tsx
import { Person } from "@mui/icons-material";
import { Avatar, useTheme } from "@mui/material";
import { CheckCircle, Eye, UserPlus, XCircle } from "lucide-react";
import React, { useMemo, useState, type ReactNode } from "react";
import type { SnackbarState } from "../../../../components/types/SnackbarState";
import { SnackbarUI } from "../../../../ui/Snack/Snackbar";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";
import ConfirmModal from "../../../../ui/alerts/confirm.alert.component";
import { FilterPanel } from "../../../../ui/filter/FilterTable";
import { useBuses } from "../../../Buses/hook/useBuses";
import { DriversModal } from "../components/chofer.modal";
import { CreateDriversModal } from "../components/create.modal";
import { useDeleteDriver, useDrivers } from "../hooks/useDriver";
import type { DriverResponse } from "../types/drivet.type";

const DriversPage: React.FC = () => {
  const { data: busesPage } = useBuses(1, 1000);
  const buses = busesPage?.data ?? [];

  const theme = useTheme();

  // Usar los hooks de React Query
  const { data: drivers = [], isLoading } = useDrivers();
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [driverToToggle, setDriverToToggle] = useState<DriverResponse | null>(
    null,
  );
  const { mutate, isPending } = useDeleteDriver();
  const [selectedDriver, setSelectedDriver] = useState<DriverResponse | null>(
    null,
  );
  const [open, setOpen] = useState(false);
  const [createmodalOpen, setCreatemodalOpen] = useState(false);
  const [searchText, setSearchText] = useState<string>("");

  const filteredDrivers = useMemo(() => {
    const text = searchText.toLowerCase();
    return drivers.filter(
      (d) =>
        d.name.toLowerCase().includes(text) ||
        d.licencia.toLowerCase().includes(text) ||
        d.telefono.includes(text) ||
        d.bus.plate.toLowerCase().includes(text),
    );
  }, [drivers, searchText]);

  const handleEdit = (driver: DriverResponse) => {
    setSelectedDriver(driver);
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleConfirmToggle = () => {
    if (driverToToggle) {
      mutate(driverToToggle.id, {
        onSuccess: () => {
          setShowConfirmModal(false);
          setDriverToToggle(null);
        },
        onError: () => {
          setShowConfirmModal(false);
          setDriverToToggle(null);
        },
      });
    }
  };

  const handleToggleClick = (driver: DriverResponse) => {
    setDriverToToggle(driver);
    setShowConfirmModal(true);
  };
  const data = [
    {
      label: "avatar",
      key: "id",
      render: (_, row) => (
        <div className="">
          <div
            className="text-sm"
            style={{ color: theme.palette.text.secondary }}
          >
            <Avatar alt={row.name}>
              <Person />
            </Avatar>
          </div>
        </div>
      ),
    },
    {
      label: "Nombre",
      key: "name",
    },
    {
      label: "Licencia",
      key: "licencia",
    },
    {
      label: "Teléfono",
      key: "telefono",
    },
    {
      label: "Bus",
      key: "id",
      render: (_, row) => <div className="">{row.bus.plate}</div>,
    },
    {
      label: "Acciones",
      key: "id",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              handleEdit(row);
            }}
            disabled={isLoading}
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: theme.palette.info.main + "20",
              color: theme.palette.info.main,
            }}
            title="ver"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleToggleClick(row)}
            disabled={isLoading}
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: row.isActiver
                ? theme.palette.warning.main + "20"
                : theme.palette.success.main + "20",
              color: row.isActiver
                ? theme.palette.warning.main
                : theme.palette.success.main,
            }}
            title={row.isActiver ? "Desactivar" : "Activar"}
          >
            {row.isActiver ? <XCircle size={16} /> : <CheckCircle size={16} />}
          </button>
        </div>
      ),
    },
  ] satisfies Array<{
    label: string;
    key: keyof DriverResponse | "terminal.name";
    render?: (value: any, row: any) => ReactNode;
  }>;

  const headers: HeaderItems[] = data;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestión de Choferes</h1>
          <p
            className="text-sm"
            style={{ color: theme.palette.text.secondary }}
          >
            Gestiona la información, estado y datos operativos de los choferes
            registrados
          </p>
        </div>

        <button
          onClick={() => setCreatemodalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white"
          style={{ backgroundColor: theme.palette.primary.main }}
        >
          <UserPlus size={20} />
          Nuevo Chofer
        </button>
      </div>

      <FilterPanel
        searchText={searchText}
        setSearchText={setSearchText}
        searchLabel="Buscar choferes"
      />
      <DataTable
        isLoading={isLoading}
        labelLoading="cargando items..."
        headerLabel={headers}
        data={filteredDrivers!}
      />

      <DriversModal open={open} onClose={handleClose} driver={selectedDriver} />

      <CreateDriversModal
        open={createmodalOpen}
        buses={buses}
        onClose={() => setCreatemodalOpen(false)}
      />

      <SnackbarUI
        open={snackbar.open}
        message={snackbar.message}
        severity="info"
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        sx={{ width: "100%" }}
      />

      <ConfirmModal
        open={showConfirmModal}
        icon={
          driverToToggle?.isActiver ? (
            <XCircle size={48} className="mx-auto mb-4 text-yellow-500" />
          ) : (
            <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
          )
        }
        title={
          driverToToggle?.isActiver ? "Desactivar chofer" : "Activar chofer"
        }
        description={
          driverToToggle?.isActiver
            ? `¿Estás seguro de que deseas desactivar al chofer "${driverToToggle?.name}"?`
            : `¿Estás seguro de que deseas activar al chofer "${driverToToggle?.name}"?`
        }
        confirmText={isPending ? "Procesando..." : "Confirmar"}
        cancelText="Cancelar"
        loading={isPending}
        confirmColor={
          driverToToggle?.isActiver
            ? theme.palette.warning.main
            : theme.palette.success.main
        }
        onClose={() => {
          setShowConfirmModal(false);
          setDriverToToggle(null);
        }}
        onConfirm={handleConfirmToggle}
      />
    </div>
  );
};

export default DriversPage;
