import { useTheme } from "@mui/material";
import {
    Calendar,
    CheckCircle,
    Edit2,
    Eye,
    Filter,
    Mail,
    Phone,
    RotateCcw,
    Search,
    Trash2,
    User,
    XCircle,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";
import AddClient from "../components/modals/Add";
import ConfirmDelete from "../components/modals/Confirm";
import DetailsModal from "../components/modals/Details.modal";
import EditClient from "../components/modals/Edit";
import { useClients } from "../hooks/useClients";
import type { Client, ClientResponse } from "../interfaces/client.interface";
import { formatCurrency, formatDate } from "../logic/formatedate";
import type { Status } from "../types/client.type";
import { FilterPanel } from "../../../../ui/filter/FilterTable";

const ClientPage = () => {
    const theme = useTheme();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const { data: clients, isPending } = useClients(page, limit);
    // Manejadores de paginación
    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1); // Resetear a la primera página cuando cambia el límite
    };
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("todos");
    const [sortBy, setSortBy] = useState("name");
    const [showModal, setShowModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingClient, setEditingClient] = useState<any>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectClientId, setSelectClientId] = useState<string>();
    const [statusclient, setStatusclient] = useState<Status>()
    const [showViewModal, setShowViewModal] = useState<ClientResponse | null>(
        null
    );


    const filteredClients = clients?.data
        .filter((client) => {
            const matchesSearch =
                client.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.phone.includes(searchTerm);

            const matchesStatus =
                statusFilter === "todos" || client.status === statusFilter;

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortBy === "name") return a.firstName.localeCompare(b.firstName);
            if (sortBy === "totalSpent") return b.totalSpent - a.totalSpent;
            if (sortBy === "joinDate")
                return (
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
            return 0;
        });

    // Actualizar cliente
    const handleUpdateClient = () => {
        if (!editingClient) return;
        setEditingClient(null);
        setShowModal(false);
    };
    const data = [
        {
            label: "Cliente",
            key: "firstName",
            render: (_, row) => (
                <div className="flex items-center gap-3 ">
                    <div
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{
                            backgroundColor: theme.palette.primary.main + "20",
                        }}
                    >
                        <User
                            size={20}
                            style={{ color: theme.palette.primary.main }}
                        />
                    </div>
                    <div>
                        <p className="font-medium">{row.firstName}</p>
                        <p className="font-medium">{row.lastName}</p>
                        <p
                            className="text-sm"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Última compra: {formatDate(row.lastPurchase)}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            label: "Contacto",
            key: "id",
            render: (_, row) => (
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Mail
                            size={14}
                            style={{ color: theme.palette.text.secondary }}
                        />
                        <span className="text-sm">{row.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Phone
                            size={14}
                            style={{ color: theme.palette.text.secondary }}
                        />
                        <span className="text-sm">{row.phone}</span>
                    </div>
                </div>
            )
        },
        {
            label: "Registro",
            key: "",
            render: (_, row) => (
                <div className="flex items-center gap-2">
                    <Calendar
                        size={14}
                        style={{ color: theme.palette.text.secondary }}
                    />
                    <span>{formatDate(row.createdAt)}</span>
                </div>
            )
        },
        {
            label: "Estado",
            key: "",
            render: (_, row) => (<span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${row.status === "Active"
                    ? "bg-green-500/20 text-green-600"
                    : "bg-red-500/20 text-red-600"
                    }`}
            >
                {row.status === "Active" ? (
                    <>
                        <CheckCircle size={12} />
                        Activo
                    </>
                ) : (
                    <>
                        <XCircle size={12} />
                        Inactivo
                    </>
                )}
            </span>)
        },
        {
            label: "Total Gastado",
            key: "",
            render: (_, row) => (<div className="p-4 font-bold" style={{ color: theme.palette.primary.main }}>   {formatCurrency(row.totalSpent)}</div>)
        },
        {
            label: "Acciones",
            key: "",
            render: (_, row) => (

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowViewModal(row)}
                        className="p-2 rounded-lg hover:bg-opacity-20 transition-colors cursor-pointer"
                        style={{
                            backgroundColor: theme.palette.info.main + "20",
                            color: theme.palette.info.main,
                        }}
                    >
                        <Eye size={16} />
                    </button>
                    <button
                        onClick={() => {
                            setEditingClient(row);
                            setShowModal(true);
                        }}
                        className="p-2 rounded-lg hover:bg-opacity-20 transition-colors cursor-pointer"
                        style={{
                            backgroundColor: theme.palette.warning.main + "20",
                            color: theme.palette.warning.main,
                        }}
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => {
                            setSelectClientId(row.id);
                            setShowDeleteConfirm(true);
                            setStatusclient(row.status)
                        }}
                        className="p-2 rounded-lg hover:bg-opacity-20 transition-colors cursor-pointer"
                        style={{
                            backgroundColor:
                                row.status === "Active" ?
                                    theme.palette.error.main + "20" :
                                    theme.palette.success.main + "20",
                            color: row.status === "Active"
                                ? theme.palette.error.main
                                : theme.palette.success.main,
                        }}
                    >
                        {row.status === "Active" ? <Trash2 size={16} /> : <RotateCcw size={16} />}

                    </button>
                </div>

            )
        },
    ] satisfies Array<{
        label: string;
        key: keyof Client | "";
        render?: (value: any, row: any) => ReactNode;
    }>;

    const headers: HeaderItems[] = data;
    return (
        <div
            className="p-6 space-y-6"
            style={{ color: theme.palette.text.primary }}
        >
            {/* Header con acciones */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Clientes</h1>
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Administra la información de tus usuarios registrados
                    </p>
                </div>
            </div>

            {/* Filtros y búsqueda */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Buscador */}
                <div className="relative">
                    <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                        size={20}
                        style={{ color: theme.palette.text.secondary }}
                    />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, email o teléfono..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                            border: `1px solid ${theme.palette.divider}`,
                        }}
                    />
                </div>

                {/* Filtro por estado */}
                <div className="flex items-center gap-2">
                    <Filter size={18} style={{ color: theme.palette.text.secondary }} />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                            border: `1px solid ${theme.palette.divider}`,
                        }}
                    >
                        <option value="todos">Todos los estados</option>
                        <option value="activo">Activos</option>
                        <option value="inactivo">Inactivos</option>
                    </select>
                </div>

                {/* Ordenar por */}
                <div className="flex items-center gap-2">
                    <span style={{ color: theme.palette.text.secondary }}>
                        Ordenar por:
                    </span>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                            border: `1px solid ${theme.palette.divider}`,
                        }}
                    >
                        <option value="name">Nombre</option>
                        <option value="totalSpent">Total gastado</option>
                        <option value="joinDate">Fecha de registro</option>
                    </select>
                </div>
            </div>
            <FilterPanel
                searchText={searchTerm}
                setSearchText={setSearchTerm}
                searchLabel="Buscar por nombre, email o teléfono..."
                filters={[
                    {
                        key: "status",
                        label: "Estado",
                        value: statusFilter,
                        onChange: (value) => setStatusFilter(value as string),
                        options: [
                            { label: "Todos los estados", value: "todos" },
                            { label: "Activos", value: "Active" },
                            { label: "Inactivos", value: "Inactive" },
                        ],
                    },
                    {
                        key: "sort",
                        label: "Ordenar por",
                        value: sortBy,
                        onChange: (value) => setSortBy(value as string),
                        options: [
                            { label: "Nombre", value: "name" },
                            { label: "Total gastado", value: "totalSpent" },
                            { label: "Fecha de registro", value: "joinDate" },
                        ],
                    },
                ]}
            />
            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Total Clientes
                            </p>
                            <p className="text-2xl font-bold">{clients?.data.length}</p>
                        </div>
                        <div className="p-3 rounded-full bg-blue-500/10">
                            <User className="text-blue-500" size={24} />
                        </div>
                    </div>
                </div>

                <div
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Clientes Activos
                            </p>
                            <p className="text-2xl font-bold">
                                {clients?.data.filter((c) => c.status === "Active").length}
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-green-500/10">
                            <CheckCircle className="text-green-500" size={24} />
                        </div>
                    </div>
                </div>

                <div
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Clientes Inactivos
                            </p>
                            <p className="text-2xl font-bold">
                                {clients?.data.filter((c) => c.status === "Inactive").length}
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-red-500/10">
                            <XCircle className="text-red-500" size={24} />
                        </div>
                    </div>
                </div>

                <div
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: theme.palette.background.paper }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Ingresos Totales
                            </p>
                            <p className="text-2xl font-bold">
                                {formatCurrency(
                                    clients?.data.reduce((sum, c) => sum + c.totalSpent, 0) ?? 0
                                )}
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-purple-500/10">
                            <User className="text-purple-500" size={24} />
                        </div>
                    </div>
                </div>
            </div>
            <DataTable
                isLoading={isPending}
                labelLoading="cargando items..."
                headerLabel={headers}
                data={filteredClients!}
                meta={clients?.meta}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
            />

            {/* Modal para agregar/editar cliente */}
            {showModal && (
                <EditClient
                    setEditingClient={setEditingClient}
                    editingClient={editingClient}
                    setShowModal={setShowModal}
                    handleUpdateClient={handleUpdateClient}
                />
            )}
            {showAddModal && <AddClient setShowAddModal={setShowAddModal} />}
            {/* Modal de confirmación para eliminar */}
            {showDeleteConfirm && (
                <ConfirmDelete
                    id={selectClientId!}
                    setShowDeleteConfirm={setShowDeleteConfirm}
                    Status={statusclient!}
                />
            )}

            {/* Modal para ver detalles */}
            {showViewModal && (
                <DetailsModal
                    showViewModal={showViewModal}
                    setShowViewModal={setShowViewModal}
                />
            )}
        </div>
    );
};

export default ClientPage;
