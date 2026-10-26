import {
  AlertCircle,
  Box,
  Building,
  CheckCircle,
  Edit2,
  Filter,
  Plus,
  Search,
  XCircle
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useMe } from "../../hooks/useUsersMe";
import { usePermissions } from "../../helpers/usePermissions";
import DataTable, { type HeaderItems } from "../../ui/Tables/DataTable";
import { Button } from "../../ui/gc/Button";
import { Input } from "../../ui/gc/Input";
import { formatDateForDisplay } from "../../utils/formatDate";
import ModalCrearTerminal from "./components/modals/create.modal";
import ModalEditarTerminal from "./components/modals/editar.modal";
import {
  useChangeTerminalStatus,
  useCreateTerminal,
  useDeleteTerminal,
  useTerminals,
  useUpdateTerminal,
} from "./hook/useTerminal";
import type { Terminal, TerminalStatusFilter, UpdateTerminalDTO } from "./interfaces/Terminal.interface";

// Esta es la interfaz que DEVUELVE el GET (la simple)
interface TerminalFromAPI {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  status: "ACTIVE" | "INACTIVE" | "DELETED";
  createdAt: string;
}

const TerminalesPage = () => {
  const { data: me } = useMe();
  const { permissions } = usePermissions();
  const isAdmin = me?.role?.name === "ADMIN";
  const canCreate = isAdmin || permissions.has("create_terminals");
  const canUpdate = isAdmin || permissions.has("update_terminals");
  const canDelete = isAdmin || permissions.has("delete_terminals");
  // Estados para UI
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedTerminal, setSelectedTerminal] =
    useState<TerminalFromAPI | null>(null);
  const [terminalToDelete, setTerminalToDelete] = useState<string | null>(null);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCity, setFilterCity] = useState("all");
  // La administración incluye archivadas; los selectores de otros módulos no.
  const [filterStatus, setFilterStatus] = useState<TerminalStatusFilter>("ALL");

  // Estados para feedback
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // React Query Hooks
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const {
    data: terminalsData,
    isLoading: isLoadingTerminals,
    error: terminalsError,
  } = useTerminals(page, limit, filterStatus);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };
  const { isPending: isCreating } = useCreateTerminal();
  const { mutate: updateTerminal, isPending: isUpdating } = useUpdateTerminal();
  const { mutate: deleteTerminal, isPending: isDeleting } = useDeleteTerminal();
  const { mutate: changeStatus, isPending: isChangingStatus } = useChangeTerminalStatus();

  // Obtener ciudades únicas
  const uniqueCities = useMemo(() => {
    const cities = (terminalsData?.data ?? []).map((t) => t.city).filter(Boolean);
    return ["all", ...new Set(cities)];
  }, [terminalsData]);

  // Actualizar terminal
  const handleUpdateTerminal = (id: string, data: UpdateTerminalDTO) => {
    if (!canUpdate) return;
    updateTerminal(
      { id, data },
      {
        onSuccess: () => {
          setSuccessMessage("¡Terminal actualizada!");
          setShowSuccess(true);
          setShowEditModal(false);
          setSelectedTerminal(null);
          setTimeout(() => setShowSuccess(false), 3000);
        },
        onError: (error) => {
          setShowError(error.message || "Error al actualizar la terminal");
        },
      },
    );
  };

  // Confirmar eliminación
  const handleDeleteClick = (id: string) => {
    if (!canDelete) return;
    setTerminalToDelete(id);
    setShowConfirm(true);
  };

  // Ejecutar eliminación
  const handleDeleteTerminal = () => {
    if (!canDelete) return;
    if (terminalToDelete) {
      deleteTerminal(terminalToDelete, {
        onSuccess: () => {
          setSuccessMessage("¡Terminal archivada!");
          setShowSuccess(true);
          setShowConfirm(false);
          setTerminalToDelete(null);
          setTimeout(() => setShowSuccess(false), 3000);
        },
        onError: (error) => {
          setShowError(error.message || "Error al eliminar la terminal");
          setShowConfirm(false);
        },
      });
    }
  };

  const handleChangeStatus = (terminal: TerminalFromAPI) => {
    if (!canUpdate || terminal.status === 'DELETED') return;
    const status = terminal.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    changeStatus({ id: terminal.id, status }, {
      onSuccess: () => {
        setSuccessMessage(status === 'ACTIVE' ? 'Terminal activada' : 'Terminal desactivada');
        setShowError('');
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      },
      onError: (error) => setShowError(error.message || 'No se pudo cambiar el estado'),
    });
  };

  // Filtrar terminales
  const filteredTerminals = useMemo(() => {
    return (terminalsData?.data ?? []).filter((terminal) => {
      const matchesSearch =
        searchTerm === "" ||
        terminal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (terminal.city ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        terminal.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        terminal.phone?.includes(searchTerm);

      const matchesCity = filterCity === "all" || terminal.city === filterCity;

      return matchesSearch && matchesCity;
    });
  }, [terminalsData, searchTerm, filterCity]);

  // Estadísticas
  const totalTerminals = terminalsData?.meta.total ?? 0;
  const totalCities = uniqueCities.length - 1;

  const data = [
    {
      label: "Nombre",
      key: "name",
      render: (_, row) => (
        <div className="">
          <div className="font-medium">{row.name}</div>
          <div
            className="text-sm text-slate-500 dark:text-slate-400"
          >
            ID: {row.id}
          </div>
        </div>
      ),
    },
    {
      label: "Ciudad",
      key: "city",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Building size={16} className="text-slate-500 dark:text-slate-400" />
          <span>{row.city}</span>
        </div>
      ),
    },
    {
      label: "Dirección",
      key: "address",
      render: (_, row) => <div className="text-sm">{row.address || "—"}</div>,
    },
    {
      label: "Teléfono",
      key: "phone",
      render: (_, row) => <div className="text-sm">{row.phone || "—"}</div>,
    },
    {
      label: 'Estado',
      key: 'status',
      render: (_, row) => (
        <span className={row.status === 'ACTIVE' ? 'text-green-600' : row.status === 'DELETED' ? 'text-red-600' : 'text-amber-600'}>
          {row.status === 'ACTIVE' ? 'Activa' : row.status === 'DELETED' ? 'Eliminada' : 'Inactiva'}
        </span>
      ),
    },
    {
      label: "Creado",
      key: "createdAt",
      render: (_, row) => (
        <div className="text-sm">{formatDateForDisplay(row.createdAt)}</div>
      ),
    },
    {
      label: "Acciones",
      key: "id",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          {canUpdate && row.status !== 'DELETED' && <button
            onClick={() => {
              setSelectedTerminal(row);
              setShowEditModal(true);
            }}
            disabled={isLoading}
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50"
            style={{
              backgroundColor: "#2563eb" + "20",
              color: "#2563eb",
            }}
            title="Editar"
          >
            <Edit2 size={16} />
          </button>}
          {canUpdate && row.status !== 'DELETED' && <button
            onClick={() => handleChangeStatus(row)}
            disabled={isLoading}
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50"
            title={row.status === 'ACTIVE' ? 'Desactivar terminal' : 'Activar terminal'}
          >
            {row.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
          </button>}
          {canDelete && row.status !== 'DELETED' && <button
            onClick={() => handleDeleteClick(row.id)}
            disabled={isLoading}
            className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50"
            style={{
              backgroundColor: "#dc2626" + "20",
              color: "#dc2626",
            }}
            title="Eliminar"
          >
            <XCircle size={16} />
          </button>}
        </div>
      ),
    },
  ] satisfies Array<{
    label: string;
    key: keyof Terminal | "";
    render?: (value: any, row: any) => ReactNode;
  }>;
  const headers: HeaderItems[] = data;
  const isLoading = isCreating || isUpdating || isDeleting || isChangingStatus;

  return (
    <div className="space-y-6 p-6 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestión de Terminales</h1>
          <p
            className="text-sm text-slate-500 dark:text-slate-400"
          >
            Administra las terminales de buses registradas
          </p>
        </div>
        {canCreate && <Button onClick={() => setShowCreateModal(true)}>
          <Plus size={20} />
          Nueva Terminal
        </Button>}
      </div>

      {showError && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-700 dark:bg-red-950 dark:text-red-200">
          {showError}
        </div>
      )}
      {/* Error */}
      {terminalsError && (
        <div
          className="rounded-xl p-4 mb-4 flex items-center gap-3"
          style={{
            backgroundColor: "#dc2626" + "20",
            color: "#dc2626",
          }}
        >
          <AlertCircle size={20} />
          <p>
            Error al cargar las terminales: {(terminalsError as Error).message}
          </p>
        </div>
      )}

      {/* Tarjetas de estadísticas */}
      {isLoadingTerminals ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl bg-white p-4 dark:bg-slate-800"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 w-20 mb-2 rounded bg-gray-300"></div>
                  <div className="h-8 w-16 rounded bg-gray-300"></div>
                </div>
                <div className="w-8 h-8 rounded-full bg-gray-300"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white p-4 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm text-slate-500 dark:text-slate-400"
                >
                  Total Terminales
                </p>
                <p className="text-2xl font-bold">{totalTerminals}</p>
              </div>
              <Building
                size={32}
                style={{ color: "#2563eb" }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm text-slate-500 dark:text-slate-400"
                >
                  Ciudades
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {totalCities}
                </p>
              </div>
              <CheckCircle
                size={32}
                style={{ color: "#16a34a" }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm text-slate-500 dark:text-slate-400"
                >
                  Registradas
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {totalTerminals}
                </p>
              </div>
              <Box size={32} style={{ color: "#2563eb" }} />
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div
        className="rounded-xl bg-white p-6 dark:bg-slate-800"
      >
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            />
            <Input
              type="text"
              placeholder="Buscar por nombre, ciudad, dirección o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-4 flex-wrap">
            <select
              aria-label="Filtrar terminales por estado"
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value as TerminalStatusFilter);
                setPage(1);
              }}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
            >
              <option value="ALL">Todos los estados</option>
              <option value="ACTIVE">Activas</option>
              <option value="INACTIVE">Inactivas</option>
              <option value="DELETED">Eliminadas</option>
            </select>
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="px-4 py-2 rounded-lg"
              style={{
                backgroundColor: "#ffffff",
                color: "#0f172a",
                border: `1px solid ${"#cbd5e1"}`,
              }}
            >
              <option value="all">Todas las ciudades</option>
              {uniqueCities.slice(1).map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setSearchTerm("");
                setFilterCity("all");
                setFilterStatus("ALL");
                setPage(1);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
              style={{
                backgroundColor: "#f1f5f9",
                color: "#0f172a",
              }}
            >
              <Filter size={18} />
              Limpiar
            </button>
          </div>
        </div>
      </div>
      {/* Tabla de cajas */}
      <DataTable
        isLoading={isLoadingTerminals}
        labelLoading="cargando items..."
        headerLabel={headers}
        data={filteredTerminals}
        meta={terminalsData?.meta}
        page={page}
        limit={limit}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
      />

      {/* Modales */}
      <ModalCrearTerminal
        open={showCreateModal && canCreate}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setSuccessMessage("¡Terminal creada!");
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }}
      />

      <ModalEditarTerminal
        open={showEditModal && canUpdate}
        terminal={selectedTerminal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTerminal(null);
          setShowError("");
        }}
        onSave={handleUpdateTerminal}
        isSaving={isUpdating}
        error={showError}
      />

      {/* Modal de confirmación para eliminar */}
      {showConfirm && canDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            className="w-full max-w-md rounded-xl p-6"
            style={{
              backgroundColor: "#ffffff",
              color: "#0f172a",
            }}
          >
            <h2 className="text-xl font-bold mb-4">Archivar terminal</h2>
            <p className="mb-6">
              La terminal se ocultará de los listados operativos, pero conservará su historial. No se puede archivar si tiene viajes futuros, cajas o asignaciones activas. ¿Continuar?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: "#f1f5f9",
                  color: "#0f172a",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteTerminal}
                className="px-4 py-2 rounded-lg font-medium text-white"
                style={{ backgroundColor: "#dc2626" }}
              >
                Archivar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notificación de éxito */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div
            className="rounded-xl p-4 shadow-lg flex items-center gap-3"
            style={{
              backgroundColor: "#16a34a",
              color: "white",
            }}
          >
            <CheckCircle size={24} />
            <div>
              <p className="font-medium">{successMessage}</p>
              <p className="text-sm opacity-90">
                La operación se ha completado exitosamente
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TerminalesPage;
