import { useTheme } from "@mui/material";
import {
    AlertCircle,
    Box,
    Building,
    Check,
    CheckCircle,
    Edit2,
    Filter,
    Loader2,
    Plus,
    Search,
    X,
    XCircle,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import DataTable, { type HeaderItems } from "../../../ui/Tables/DataTable";
import { formatDateForDisplay } from "../../../utils/formatDate";
import { useTerminals } from "../../Terminales/hook/useTerminal";
import ConfirmModal from "../components/modals/Confirm.modal";
import CashShiftManager from "../components/CashShiftManager";
import { useCaja, useCreateCaja, useUpdateCaja } from "../hooks/useCaja";
import type {
    Caja,
    CreateCaja,
    UpdateCaja
} from "../interfaces/caja.interface";

const CajasPage = () => {
    const theme = useTheme();

    // Estados para UI
    const [showModal, setShowModal] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Estados para filtros y búsqueda
    const [searchTerm, setSearchTerm] = useState("");
    const [filterTerminal, setFilterTerminal] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    // Estado para el formulario
    const [formData, setFormData] = useState<CreateCaja>({
        code: "",
        name: "",
        terminalId: "",
    });

    // Estados para feedback
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState("");

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);


    const {
        data: cajasData,
        isLoading: isLoadingCajas,
        error: cajasError,
    } = useCaja(page, limit);


    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const { data: terminalsData, isLoading: isLoadingTerminals } = useTerminals(1, 1000000);
    const { mutate: createCajaMutation, isPending: isCreating } = useCreateCaja();
    const { mutate: updateCajaMutation, isPending: isUpdating } = useUpdateCaja();
    const [cajaId, setCajaId] = useState<string>();
    const [isActive, setIsActive] = useState<boolean>();
    // Cargar terminales activas
    const terminalesActivas = terminalsData?.data.filter((t) => t) || [];

    // Manejar cambios en el formulario
    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Limpiar error si existe
        if (showError) setShowError("");
    };

    // Abrir modal para crear/editar
    const handleOpenModal = (caja?: any) => {
        if (caja) {
            setEditingId(caja.id);
            setFormData({
                code: caja.code,
                name: caja.name,
                terminalId: caja.terminal?.id || caja.terminalId,
            });
        } else {
            setEditingId(null);
            setFormData({
                code: "",
                name: "",
                terminalId: "",
            });
        }
        setShowModal(true);
    };

    // Cerrar modal
    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({
            code: "",
            name: "",
            terminalId: "",
        });
        setShowError("");
    };

    // Validar formulario
    const validateForm = () => {
        if (!formData.code.trim()) {
            setShowError("El código es requerido");
            return false;
        }
        if (!formData.name.trim()) {
            setShowError("El nombre es requerido");
            return false;
        }
        if (!formData.terminalId) {
            setShowError("Debe seleccionar una terminal");
            return false;
        }

        // Verificar si el código ya existe (excepto cuando se está editando)
        const codigoExistente = cajasData?.data.find(
            (caja) =>
                caja.code === formData.code && (!editingId || caja.id !== editingId),
        );
        if (codigoExistente) {
            setShowError(`El código ${formData.code} ya está en uso`);
            return false;
        }

        return true;
    };

    // Guardar caja (crear o actualizar)
    const handleSaveCaja = () => {
        if (!validateForm()) return;

        if (editingId) {
            // Actualizar caja existente
            updateCajaMutation(
                { id: editingId, data: formData as UpdateCaja },
                {
                    onSuccess: () => {
                        setShowSuccess(true);
                        handleCloseModal();
                        setTimeout(() => setShowSuccess(false), 3000);
                    },
                    onError: (error) => {
                        setShowError(error.message || "Error al actualizar la caja");
                    },
                },
            );
        } else {
            // Crear nueva caja
            createCajaMutation(formData, {
                onSuccess: () => {
                    setShowSuccess(true);
                    handleCloseModal();
                    setTimeout(() => setShowSuccess(false), 3000);
                },
                onError: (error) => {
                    setShowError(error.message || "Error al crear la caja");
                },
            });
        }
    };

    // Abrir confirmación para eliminar/desactivar
    // Filtrar cajas
    const filteredCajas =
        cajasData?.data?.filter((caja) => {
            const matchesSearch =
                searchTerm === "" ||
                caja.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                caja.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                caja.terminal.name.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesTerminal =
                filterTerminal === "all" || caja.terminal.id === filterTerminal;
            const matchesStatus =
                filterStatus === "all" ||
                (filterStatus === "active" && caja.isActive) ||
                (filterStatus === "inactive" && !caja.isActive);

            return matchesSearch && matchesTerminal && matchesStatus;
        }) || [];

    // Obtener nombre de la terminal
    const getTerminalName = (terminalId: string) => {
        const terminal = terminalsData?.data.find((t) => t.id === terminalId);
        return terminal?.name || "Terminal Desconocida";
    };

    // Estadísticas
    const totalCajas = cajasData?.data.length || 0;
    const cajasActivas = cajasData?.data.filter((c) => c.isActive).length || 0;
    const cajasInactivas = cajasData?.data.filter((c) => !c.isActive).length || 0;

    // Formatear fecha para mostrar

    // Cargando estados
    const isLoading = isCreating || isUpdating;

    const data = [
        {
            label: "Código",
            key: "code",
            render: (_, row) => (
                <div className="">
                    <div className="font-medium">{row.code}</div>
                    <div
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        ID: {row.id}
                    </div>
                </div>
            ),
        },
        { label: "Nombre", key: "name" },
        {
            label: "Terminal",
            key: "terminal.name",
            render: (_, row) => (
                <div className="">
                    <div className="flex items-center gap-2">
                        <Building
                            size={16}
                            style={{ color: theme.palette.text.secondary }}
                        />
                        <span>{row.terminal.name}</span>
                    </div>
                    <div
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {row.terminal.id}
                    </div>
                </div>
            ),
        },
        {
            label: "Estado",
            key: "isActive",
            render: (_, row) => (
                <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${row.isActive
                        ? "bg-green-500/20 text-green-600"
                        : "bg-orange-500/20 text-orange-600"
                        }`}
                >
                    {row.isActive ? (
                        <>
                            <Check size={12} className="mr-1" />
                            Activa
                        </>
                    ) : (
                        <>
                            <X size={12} className="mr-1" />
                            Inactiva
                        </>
                    )}
                </span>
            ),
        },
        {
            label: "Creado",
            key: "createdAt",
            render: (_, row) => (
                <div className="text-sm">{formatDateForDisplay(row.createdAt)} </div>
            ),
        },
        {
            label: "Acciones",
            key: "id",
            render: (_, row) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            handleOpenModal(row);
                        }}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: theme.palette.info.main + "20",
                            color: theme.palette.info.main,
                        }}
                        title="Editar"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => {
                            setIsActive(row.isActive);
                            setCajaId(row.id);
                            setShowConfirm(true);
                        }}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: row.isActive
                                ? theme.palette.warning.main + "20"
                                : theme.palette.success.main + "20",
                            color: row.isActive
                                ? theme.palette.warning.main
                                : theme.palette.success.main,
                        }}
                        title={row.isActive ? "Desactivar" : "Activar"}
                    >
                        {row.isActive ? <XCircle size={16} /> : <CheckCircle size={16} />}
                    </button>
                </div>
            ),
        },
    ] satisfies Array<{
        label: string;
        key: keyof Caja | "terminal.name";
        render?: (value: any, row: any) => ReactNode;
    }>;

    const headers: HeaderItems[] = data;

    return (
        <div
            className="p-6 space-y-6"
            style={{ color: theme.palette.text.primary }}
        >
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Cajas</h1>
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Administra las cajas registradoras de cada terminal
                    </p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: theme.palette.primary.main }}
                >
                    <Plus size={20} />
                    Nueva Caja
                </button>
            </div>

            <CashShiftManager cajas={cajasData?.data ?? []} />

            {/* Mostrar error si hay */}
            {cajasError && (
                <div
                    className="rounded-xl p-4 mb-4 flex items-center gap-3"
                    style={{
                        backgroundColor: theme.palette.error.main + "20",
                        color: theme.palette.error.main,
                    }}
                >
                    <AlertCircle size={20} />
                    <p>Error al cargar las cajas: {(cajasError as Error).message}</p>
                </div>
            )}

            {/* Tarjetas de estadísticas */}
            {isLoadingCajas ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="rounded-xl p-4 animate-pulse"
                            style={{ backgroundColor: theme.palette.background.paper }}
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
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div
                        className="rounded-xl p-4"
                        style={{ backgroundColor: theme.palette.background.paper }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p
                                    className="text-sm"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Total Cajas
                                </p>
                                <p className="text-2xl font-bold">{totalCajas}</p>
                            </div>
                            <Box size={32} style={{ color: theme.palette.primary.main }} />
                        </div>
                    </div>

                    <div
                        className="rounded-xl p-4"
                        style={{ backgroundColor: theme.palette.background.paper }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p
                                    className="text-sm"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Activas
                                </p>
                                <p className="text-2xl font-bold text-green-600">
                                    {cajasActivas}
                                </p>
                            </div>
                            <CheckCircle
                                size={32}
                                style={{ color: theme.palette.success.main }}
                            />
                        </div>
                    </div>

                    <div
                        className="rounded-xl p-4"
                        style={{ backgroundColor: theme.palette.background.paper }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p
                                    className="text-sm"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Inactivas
                                </p>
                                <p className="text-2xl font-bold text-orange-600">
                                    {cajasInactivas}
                                </p>
                            </div>
                            <XCircle
                                size={32}
                                style={{ color: theme.palette.warning.main }}
                            />
                        </div>
                    </div>

                    <div
                        className="rounded-xl p-4"
                        style={{ backgroundColor: theme.palette.background.paper }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p
                                    className="text-sm"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Terminales
                                </p>
                                <p className="text-2xl font-bold">
                                    {terminalsData?.data?.length || 0}
                                </p>
                            </div>
                            <Building size={32} style={{ color: theme.palette.info.main }} />
                        </div>
                    </div>
                </div>
            )}

            {/* Filtros y Búsqueda */}
            <div
                className="rounded-xl p-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex-1 relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                            style={{ color: theme.palette.text.secondary }}
                        />
                        <input
                            type="text"
                            placeholder="Buscar por código, nombre o terminal..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        />
                    </div>

                    <div className="flex gap-4">
                        <select
                            value={filterTerminal}
                            onChange={(e) => setFilterTerminal(e.target.value)}
                            className="px-4 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                            disabled={isLoadingTerminals}
                        >
                            <option value="all">Todas las terminales</option>
                            {terminalsData?.data.map((terminal) => (
                                <option key={terminal.id} value={terminal.id}>
                                    {terminal.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <option value="all">Todos los estados</option>
                            <option value="active">Activas</option>
                            <option value="inactive">Inactivas</option>
                        </select>

                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setFilterTerminal("all");
                                setFilterStatus("all");
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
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
                isLoading={isLoadingCajas}
                labelLoading="carando items..."
                headerLabel={headers}
                data={filteredCajas!}
                meta={cajasData?.meta}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
            />

            {/* Modal para crear/editar caja */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <div
                        className="w-full max-w-md rounded-xl p-6"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                        }}
                    >
                        <h2 className="text-xl font-bold mb-6">
                            {editingId ? "Editar Caja" : "Nueva Caja"}
                        </h2>

                        {showError && (
                            <div
                                className="mb-4 p-3 rounded-lg flex items-center gap-2"
                                style={{
                                    backgroundColor: theme.palette.error.main + "20",
                                    color: theme.palette.error.main,
                                }}
                            >
                                <AlertCircle size={18} />
                                <span>{showError}</span>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Código *
                                </label>
                                <input
                                    type="text"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    placeholder="Ej: CR-01, CR-02"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isLoading}
                                />
                                <p
                                    className="text-xs mt-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Identificador único de la caja
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Ej: Caja Principal, Caja Express"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isLoading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Terminal *
                                </label>
                                <select
                                    name="terminalId"
                                    value={formData.terminalId}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isLoading || isLoadingTerminals}
                                >
                                    <option value="">Seleccionar terminal...</option>
                                    {terminalesActivas.map((terminal) => (
                                        <option key={terminal.id} value={terminal.id}>
                                            {terminal.name}
                                        </option>
                                    ))}
                                </select>
                                {formData.terminalId && (
                                    <p
                                        className="text-xs mt-1"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {getTerminalName(formData.terminalId)}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                onClick={handleCloseModal}
                                disabled={isLoading}
                                className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                                style={{
                                    backgroundColor: theme.palette.action.hover,
                                    color: theme.palette.text.primary,
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveCaja}
                                disabled={isLoading}
                                className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50"
                                style={{ backgroundColor: theme.palette.primary.main }}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Guardando...
                                    </>
                                ) : editingId ? (
                                    "Actualizar"
                                ) : (
                                    "Crear Caja"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de confirmación para desactivar/activar */}
            {showConfirm && (
                <ConfirmModal
                    IsActive={isActive!}
                    id={cajaId!}
                    setShowConfirm={setShowConfirm}
                />
            )}

            {/* Notificación de éxito */}
            {showSuccess && (
                <div className="fixed top-4 right-4 z-50 animate-slide-in">
                    <div
                        className="rounded-xl p-4 shadow-lg flex items-center gap-3"
                        style={{
                            backgroundColor: theme.palette.success.main,
                            color: "white",
                        }}
                    >
                        <CheckCircle size={24} />
                        <div>
                            <p className="font-medium">
                                {editingId ? "¡Caja actualizada!" : "¡Caja creada!"}
                            </p>
                            <p className="text-sm opacity-90">
                                {editingId
                                    ? "Los cambios se han guardado correctamente"
                                    : "La nueva caja ha sido registrada exitosamente"}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CajasPage;
