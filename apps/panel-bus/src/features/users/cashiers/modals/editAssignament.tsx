import { useTheme } from "@mui/material";
import {
    AlertCircle,
    Building,
    Check,
    CreditCard,
    Loader2,
    Save,
    User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useCaja } from "../../../Caja/hooks/useCaja";
import { useTerminals } from "../../../Terminales/hook/useTerminal";
import {
    useAssignedCash,
    useCashiersById,
    useUpdateAssignedTerminal
} from "../hooks/useCashiers";

interface EditAssignmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    assignmentId: string;
    onSuccess?: () => void;
}

// Tipo para el tipo de asignación
type AssignmentType = 'terminal_only' | 'caja_only' | '';

const EditAssignmentModal: React.FC<EditAssignmentModalProps> = ({
    isOpen,
    onClose,
    assignmentId,
    onSuccess
}) => {
    const theme = useTheme();

    // Estados locales del modal
    const [currentAssignment, setCurrentAssignment] = useState({
        userId: "",
        terminalId: "",
        cashId: "",
        assignmentId: ""
    });
    const [assignmentType, setAssignmentType] = useState<AssignmentType>('');
    const [showError, setShowError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [filteredCajas, setFilteredCajas] = useState<any[]>([]);
    const [showCajaSelection, setShowCajaSelection] = useState(false);

    // Hooks de datos
    const { data: terminalsPage, isLoading: isLoadingTerminals } = useTerminals(1, 100);
    const terminalsData = terminalsPage?.data;
    const { data: cajasPage, isLoading: isLoadingCajas } = useCaja(1, 100);
    const cajasData = cajasPage?.data;
    const { data: assignmentData, isLoading: isLoadingAssignment } = useCashiersById(assignmentId);

    // Hooks de mutaciones
    const assignedTerminalMutation = useUpdateAssignedTerminal();
    const assignedCashMutation = useAssignedCash();

    // Inicializar datos cuando se carga la asignación o cambia el ID
    useEffect(() => {
        if (assignmentData) {
            const terminalId = assignmentData.terminal?.id || "";
            const cashId = assignmentData.cashRegister?.id || "";

            // Determinar el tipo de asignación basado en los datos existentes
            let type: AssignmentType = '';
            if (terminalId && cashId) {
                // Si hay ambos, mostrar caja_only como tipo predeterminado
                type = 'caja_only';
            } else if (terminalId && !cashId) {
                type = 'terminal_only';
            } else if (!terminalId && cashId) {
                type = 'caja_only';
            }

            setAssignmentType(type);
            setCurrentAssignment({
                userId: assignmentData.companyUser.id,
                terminalId: terminalId,
                cashId: cashId,
                assignmentId: assignmentData.id
            });

            // Filtrar cajas basadas en la terminal seleccionada
            if (terminalId) {
                const filtered = cajasData?.filter((caja) => caja.terminal.id === terminalId) || [];
                setFilteredCajas(filtered);
                setShowCajaSelection(type === 'caja_only');
            } else {
                setFilteredCajas([]);
                setShowCajaSelection(type === 'caja_only');
            }
        } else {
            // Resetear si no hay datos
            setAssignmentType('');
            setCurrentAssignment({
                userId: "",
                terminalId: "",
                cashId: "",
                assignmentId: ""
            });
            setFilteredCajas([]);
            setShowCajaSelection(false);
        }
        setShowError("");
    }, [assignmentData, cajasData]);

    // Efecto para filtrar cajas cuando cambia la terminal seleccionada
    useEffect(() => {
        if (currentAssignment.terminalId) {
            const filtered = cajasData?.filter((caja) => caja.terminal.id === currentAssignment.terminalId) || [];
            setFilteredCajas(filtered);

            // Si la caja actual no pertenece a la terminal seleccionada, limpiarla
            if (currentAssignment.cashId) {
                const currentCaja = cajasData?.find(c => c.id === currentAssignment.cashId);
                if (currentCaja && currentCaja.terminal.id !== currentAssignment.terminalId) {
                    setCurrentAssignment(prev => ({ ...prev, cashId: "" }));
                }
            }
        } else {
            // Si no hay terminal seleccionada, mostrar todas las cajas
            setFilteredCajas(cajasData || []);
        }
    }, [currentAssignment.terminalId, cajasData]);

    // Manejar cambio del tipo de asignación
    const handleAssignmentTypeChange = (type: AssignmentType) => {
        setAssignmentType(type);
        setShowError("");

        // Resetear selecciones según el tipo
        if (type === 'terminal_only') {
            setCurrentAssignment(prev => ({ ...prev, cashId: "" }));
            setShowCajaSelection(false);
        } else if (type === 'caja_only') {
            setShowCajaSelection(true);
            // No resetear terminalId si ya estaba seleccionada (para edición)
        } else {
            setShowCajaSelection(false);
            setCurrentAssignment(prev => ({ ...prev, terminalId: "", cashId: "" }));
        }
    };

    // Si el modal no está abierto, no renderizar nada
    if (!isOpen) return null;

    // Obtener nombre de terminal
    const getTerminalName = (terminalId?: string) => {
        if (!terminalId) return "";
        const terminal = terminalsData?.find((t) => t.id === terminalId);
        return terminal?.name || "Terminal desconocida";
    };

    // Obtener nombre de caja
    const getCajaName = (cashId?: string) => {
        if (!cashId) return "";
        const caja = cajasData?.find((c) => c.id === cashId);
        return caja ? `${caja.code} - ${caja.name}` : "Caja desconocida";
    };

    // Obtener caja seleccionada
    const getSelectedCaja = () => {
        return cajasData?.find(c => c.id === currentAssignment.cashId);
    };

    // Manejar cambio de terminal
    const handleTerminalChange = (terminalId: string) => {
        setCurrentAssignment(prev => ({
            ...prev,
            terminalId: terminalId,
            cashId: "" // Resetear caja cuando cambia la terminal
        }));
    };

    // Manejar cambio de caja
    const handleCajaChange = (cashId: string) => {
        setCurrentAssignment(prev => ({
            ...prev,
            cashId: cashId
        }));
    };

    // Validar asignación
    const validateAssignment = () => {
        if (!currentAssignment.userId) {
            setShowError("Debe seleccionar un administrador");
            return false;
        }

        if (!assignmentType) {
            setShowError("Debe seleccionar un tipo de asignación");
            return false;
        }

        if (assignmentType === 'terminal_only' && !currentAssignment.terminalId) {
            setShowError("Debe seleccionar una terminal");
            return false;
        }

        if (assignmentType === 'caja_only') {
            if (!currentAssignment.terminalId) {
                setShowError("Para asignar una caja primero debe seleccionar una terminal");
                return false;
            }
            if (!currentAssignment.cashId) {
                setShowError("Debe seleccionar una caja");
                return false;
            }
        }

        return true;
    };

    // Guardar asignación de terminal
    const handleSaveTerminalAssignment = async () => {
        setIsSaving(true);
        try {
            await assignedTerminalMutation.mutateAsync({
                id: assignmentId,
                userId: currentAssignment.userId,
                terminalId: currentAssignment.terminalId
            });

            onSuccess?.();
            onClose();
        } catch (error) {
            setShowError("Error al asignar terminal. Intente nuevamente.");
            console.error("Error assigning terminal:", error);
        } finally {
            setIsSaving(false);
        }
    };

    // Guardar asignación de caja
    const handleSaveCashAssignment = async () => {
        setIsSaving(true);
        try {
            await assignedCashMutation.mutateAsync({
                id: currentAssignment.assignmentId || "",
                userId: currentAssignment.userId,
                cashId: currentAssignment.cashId
            });

            onSuccess?.();
            onClose();
        } catch (error) {
            setShowError("Error al asignar caja. Intente nuevamente.");
            console.error("Error assigning cash:", error);
        } finally {
            setIsSaving(false);
        }
    };

    // Guardar asignación según el tipo
    const handleSaveAssignment = async () => {
        if (!validateAssignment()) return;

        setIsSaving(true);

        try {
            if (assignmentType === 'terminal_only') {
                await handleSaveTerminalAssignment();
            } else if (assignmentType === 'caja_only') {
                await handleSaveCashAssignment();
            }
        } catch (error) {
            setShowError("Error al guardar la asignación. Intente nuevamente.");
            console.error("Error saving assignment:", error);
        } finally {
            setIsSaving(false);
        }
    };

    // Estado de carga de mutaciones
    const isSavingMutation = assignedTerminalMutation.isPending || assignedCashMutation.isPending || isSaving;

    // Mostrar carga mientras se obtienen los datos
    if (isLoadingAssignment) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <div
                    className="w-full max-w-lg rounded-xl p-6"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        color: theme.palette.text.primary,
                    }}
                >
                    <div className="text-center py-8">
                        <Loader2 size={48} className="mx-auto mb-4 animate-spin" style={{ color: theme.palette.primary.main }} />
                        <h3 className="text-lg font-medium mb-2">Cargando asignación</h3>
                        <p className="text-gray-600">
                            Obteniendo información de la asignación...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Si no hay datos de asignación, mostrar mensaje
    if (!assignmentData) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <div
                    className="w-full max-w-lg rounded-xl p-6"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        color: theme.palette.text.primary,
                    }}
                >
                    <div className="text-center py-8">
                        <AlertCircle size={48} className="mx-auto mb-4" style={{ color: theme.palette.error.main }} />
                        <h3 className="text-lg font-medium mb-2">Asignación no encontrada</h3>
                        <p className="text-gray-600 mb-4">
                            No se pudo encontrar la asignación con ID: {assignmentId}
                        </p>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg font-medium"
                            style={{
                                backgroundColor: theme.palette.primary.main,
                                color: "white",
                            }}
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div
                className="w-full max-w-lg rounded-xl p-6"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
            >
                <h2 className="text-xl font-bold mb-6">
                    Editar Asignación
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

                <div className="space-y-6">
                    {/* Información del Administrador (solo lectura) */}
                    <div>
                        <label className="block text-sm font-medium mb-3 flex items-center gap-2">
                            <User size={16} />
                            Administrador
                        </label>
                        <div className="p-3 rounded-lg" style={{
                            backgroundColor: theme.palette.action.hover,
                        }}>
                            <p className="font-medium">
                                {assignmentData.companyUser.first_name} {assignmentData.companyUser.last_name}
                            </p>
                            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                {assignmentData.companyUser.email} • {assignmentData.companyUser.role.name}
                            </p>
                        </div>
                    </div>

                    {/* Selección del tipo de asignación */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Tipo de Asignación *
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <button
                                onClick={() => handleAssignmentTypeChange('terminal_only')}
                                className={`p-4 rounded-lg text-center transition-all ${assignmentType === 'terminal_only'
                                    ? 'ring-2 ring-blue-500'
                                    : 'hover:opacity-90'
                                    }`}
                                style={{
                                    backgroundColor: assignmentType === 'terminal_only'
                                        ? theme.palette.primary.main + "20"
                                        : theme.palette.action.hover,
                                    border: `1px solid ${assignmentType === 'terminal_only'
                                        ? theme.palette.primary.main
                                        : theme.palette.divider
                                        }`,
                                }}
                            >
                                <Building size={24} className="mx-auto mb-2" />
                                <p className="font-medium">Solo Terminal</p>
                                <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                    Asignar solo terminal
                                </p>
                            </button>

                            <button
                                onClick={() => handleAssignmentTypeChange('caja_only')}
                                className={`p-4 rounded-lg text-center transition-all ${assignmentType === 'caja_only'
                                    ? 'ring-2 ring-purple-500'
                                    : 'hover:opacity-90'
                                    }`}
                                style={{
                                    backgroundColor: assignmentType === 'caja_only'
                                        ? theme.palette.secondary.main + "20"
                                        : theme.palette.action.hover,
                                    border: `1px solid ${assignmentType === 'caja_only'
                                        ? theme.palette.secondary.main
                                        : theme.palette.divider
                                        }`,
                                }}
                            >
                                <CreditCard size={24} className="mx-auto mb-2" />
                                <p className="font-medium">Solo Caja</p>
                                <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                    Asignar solo caja
                                </p>
                            </button>
                        </div>
                    </div>

                    {/* Selección de Terminal (siempre visible para terminal_only y condicional para caja_only) */}
                    {(assignmentType === 'terminal_only' ||
                        (assignmentType === 'caja_only' && !currentAssignment.terminalId)) && (
                            <div>
                                <label className="block text-sm font-medium mb-3 flex items-center gap-2">
                                    <Building size={16} />
                                    Seleccionar Terminal *
                                    {assignmentType === 'caja_only' && (
                                        <span className="text-xs text-yellow-600">
                                            (Requerido para asignar caja)
                                        </span>
                                    )}
                                </label>
                                <div className="space-y-2">
                                    {isLoadingTerminals ? (
                                        <div className="text-center py-4">
                                            <Loader2 size={20} className="mx-auto animate-spin" />
                                            <p className="text-sm mt-2">Cargando terminales...</p>
                                        </div>
                                    ) : (
                                        <>
                                            <select
                                                value={currentAssignment.terminalId}
                                                onChange={(e) => handleTerminalChange(e.target.value)}
                                                className="w-full px-3 py-2 rounded-lg"
                                                style={{
                                                    backgroundColor: theme.palette.background.default,
                                                    color: theme.palette.text.primary,
                                                    border: `1px solid ${theme.palette.divider}`,
                                                }}
                                            >
                                                <option value="">Seleccionar terminal...</option>
                                                {terminalsData?.map((terminal) => (
                                                    <option key={terminal.id} value={terminal.id}>
                                                        {terminal.name} - {terminal.city}
                                                    </option>
                                                ))}
                                            </select>

                                            {currentAssignment.terminalId && (
                                                <div className="mt-2 p-3 rounded-lg flex items-center justify-between" style={{
                                                    backgroundColor: theme.palette.primary.main + "10",
                                                    border: `1px solid ${theme.palette.primary.main}20`,
                                                }}>
                                                    <div>
                                                        <p className="text-sm font-medium">
                                                            Terminal seleccionada: {getTerminalName(currentAssignment.terminalId)}
                                                        </p>
                                                    </div>
                                                    <Check size={16} style={{ color: theme.palette.success.main }} />
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                    {/* Selección de Caja (solo para caja_only) */}
                    {assignmentType === 'caja_only' && showCajaSelection && (
                        <div>
                            <label className="block text-sm font-medium mb-3 flex items-center gap-2">
                                <CreditCard size={16} />
                                Seleccionar Caja *
                                {currentAssignment.terminalId && (
                                    <span
                                        className="text-xs px-2 py-1 rounded-full ml-2"
                                        style={{
                                            backgroundColor: theme.palette.info.main + "20",
                                            color: theme.palette.info.main,
                                        }}
                                    >
                                        Filtradas por terminal
                                    </span>
                                )}
                            </label>
                            <div className="space-y-2">
                                {isLoadingCajas ? (
                                    <div className="text-center py-4">
                                        <Loader2 size={20} className="mx-auto animate-spin" />
                                        <p className="text-sm mt-2">Cargando cajas...</p>
                                    </div>
                                ) : (
                                    <>
                                        <select
                                            value={currentAssignment.cashId}
                                            onChange={(e) => handleCajaChange(e.target.value)}
                                            disabled={!currentAssignment.terminalId || filteredCajas.length === 0}
                                            className="w-full px-3 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                color: theme.palette.text.primary,
                                                border: `1px solid ${theme.palette.divider}`,
                                            }}
                                        >
                                            <option value="">Seleccionar caja...</option>
                                            {!currentAssignment.terminalId ? (
                                                <option value="" disabled>
                                                    Primero seleccione una terminal
                                                </option>
                                            ) : filteredCajas.length === 0 ? (
                                                <option value="" disabled>
                                                    No hay cajas disponibles para esta terminal
                                                </option>
                                            ) : (
                                                filteredCajas
                                                    .filter((caja) => caja.isActive)
                                                    .map((caja) => (
                                                        <option key={caja.id} value={caja.id}>
                                                            {caja.code} - {caja.name}
                                                        </option>
                                                    ))
                                            )}
                                        </select>

                                        {currentAssignment.cashId && (
                                            <div className="mt-2 p-3 rounded-lg flex items-center justify-between" style={{
                                                backgroundColor: theme.palette.secondary.main + "10",
                                                border: `1px solid ${theme.palette.secondary.main}20`,
                                            }}>
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        Caja seleccionada: {getCajaName(currentAssignment.cashId)}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-600">
                                                            Activa
                                                        </span>
                                                        <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                                            Terminal: {getSelectedCaja()?.terminal.name}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Check size={16} style={{ color: theme.palette.success.main }} />
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Resumen de cambios */}
                    <div
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.action.hover }}
                    >
                        <h3 className="font-medium mb-3">Resumen de Cambios</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span style={{ color: theme.palette.text.secondary }}>
                                    Administrador:
                                </span>
                                <span className="font-medium">
                                    {assignmentData.companyUser.first_name} {assignmentData.companyUser.last_name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span style={{ color: theme.palette.text.secondary }}>
                                    Nuevo Tipo:
                                </span>
                                <span className="font-medium">
                                    {assignmentType === 'terminal_only' ? 'Solo Terminal' :
                                        assignmentType === 'caja_only' ? 'Solo Caja' : 'No seleccionado'}
                                </span>
                            </div>
                            {assignmentData.terminal && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Terminal Actual:
                                    </span>
                                    <span className="font-medium line-through">
                                        {assignmentData.terminal.name}
                                    </span>
                                </div>
                            )}
                            {currentAssignment.terminalId && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Nueva Terminal:
                                    </span>
                                    <span className="font-medium text-green-600">
                                        {getTerminalName(currentAssignment.terminalId)}
                                    </span>
                                </div>
                            )}
                            {assignmentData.cashRegister && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Caja Actual:
                                    </span>
                                    <span className="font-medium line-through">
                                        {assignmentData.cashRegister.code} - {assignmentData.cashRegister.name}
                                    </span>
                                </div>
                            )}
                            {currentAssignment.cashId && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Nueva Caja:
                                    </span>
                                    <span className="font-medium text-green-600">
                                        {getCajaName(currentAssignment.cashId)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                    <button
                        onClick={onClose}
                        disabled={isSavingMutation}
                        className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSaveAssignment}
                        disabled={isSavingMutation || !assignmentType ||
                            (assignmentType === 'terminal_only' && !currentAssignment.terminalId) ||
                            (assignmentType === 'caja_only' && (!currentAssignment.terminalId || !currentAssignment.cashId))}
                        className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ backgroundColor: theme.palette.primary.main }}
                    >
                        {isSavingMutation ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Guardando...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Actualizar Asignación
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditAssignmentModal;