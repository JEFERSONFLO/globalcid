import { useTheme } from "@mui/material";
import {
    AlertCircle,
    ArrowRight,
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
import { useAdmins } from "../../admin/hooks/useAdmin";
import type { AdminUser } from "../../admin/types/admin.type";
import {
    useAssignedCash,
    useAssignedTerminal,
    useCashiers
} from "../hooks/useCashiers";

interface CreateAssignmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

// Tipo para el tipo de asignación
type AssignmentType = 'terminal_only' | 'both';

// Paso actual del proceso
type Step = 'select_admin' | 'select_type' | 'select_terminal' | 'select_caja' | 'assigning_terminal' | 'assigning_caja';

// Tipo para la respuesta de la API de terminal
interface TerminalAssignmentResponse {
    id: string;
    companyUserId: string;
    terminalId: string;
    cashRegisterId: string | null;
    assignedTerminalAt: string;
    assignedCashRegisterAt: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

const getAdminDisplayName = (admin?: AdminUser): string =>
    admin ? ([admin.first_name, admin.last_name].filter(Boolean).join(" ") || admin.email) : "No seleccionado";

const CreateAssignmentModal: React.FC<CreateAssignmentModalProps> = ({
    isOpen,
    onClose,
    onSuccess
}) => {
    const theme = useTheme();

    // Estados locales del modal
    const [currentAssignment, setCurrentAssignment] = useState({
        userId: "",
        terminalId: "",
        cashId: "",
    });
    const [assignmentType, setAssignmentType] = useState<AssignmentType>('terminal_only');
    const [currentStep, setCurrentStep] = useState<Step>('select_admin');
    const [showError, setShowError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [filteredCajas, setFilteredCajas] = useState<any[]>([]);

    // Hooks de datos
    const { data: adminsPage, isLoading: isLoadingAdmins } = useAdmins(1, 100);
    const adminsData = adminsPage?.data;
    const { data: terminalsPage, isLoading: isLoadingTerminals } = useTerminals(1, 100);
    const terminalsData = terminalsPage?.data;
    const { data: cajasPage, isLoading: isLoadingCajas } = useCaja(1, 100);
    const cajasData = cajasPage?.data;
    const { data: assignments = [] } = useCashiers();

    // Hooks de mutaciones
    const assignedTerminalMutation = useAssignedTerminal();
    const assignedCashMutation = useAssignedCash();

    // Efecto para filtrar cajas cuando cambia la terminal seleccionada
    useEffect(() => {
        if (currentAssignment.terminalId) {
            const filtered = cajasData?.filter((caja) => caja.terminal.id === currentAssignment.terminalId) || [];
            setFilteredCajas(filtered);

            if (currentAssignment.cashId) {
                const currentCaja = cajasData?.find(c => c.id === currentAssignment.cashId);
                if (currentCaja && currentCaja.terminal.id !== currentAssignment.terminalId) {
                    setCurrentAssignment(prev => ({ ...prev, cashId: "" }));
                }
            }
        } else {
            setFilteredCajas([]);
        }
    }, [currentAssignment.terminalId, cajasData]);

    // Resetear cuando se cierra el modal
    useEffect(() => {
        if (!isOpen) {
            setCurrentAssignment({
                userId: "",
                terminalId: "",
                cashId: "",
            });
            setAssignmentType('terminal_only');
            setCurrentStep('select_admin');
            setShowError("");
            setFilteredCajas([]);
        }
    }, [isOpen]);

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

    // Obtener admin seleccionado
    const getSelectedAdmin = () => {
        return adminsData?.find(a => a.id === currentAssignment.userId);
    };

    // Manejar cambio de admin
    const handleAdminChange = (userId: string) => {
        setCurrentAssignment(prev => ({
            ...prev,
            userId: userId,
            terminalId: "",
            cashId: ""
        }));
    };

    // Manejar cambio de tipo de asignación
    const handleTypeChange = (type: AssignmentType) => {
        setAssignmentType(type);
        setShowError("");

        if (type === 'terminal_only') {
            setCurrentAssignment(prev => ({ ...prev, cashId: "" }));
            // Ir directamente a seleccionar terminal
            goToStep('select_terminal');
        } else if (type === 'both') {
            // Ir a seleccionar terminal primero
            goToStep('select_terminal');
        }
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

    // Navegar entre pasos
    const goToStep = (step: Step) => {
        setShowError("");
        setCurrentStep(step);
    };

    // Validar paso actual
    const validateCurrentStep = () => {
        if (currentStep === 'select_admin') {
            if (!currentAssignment.userId) {
                setShowError("Debe seleccionar un administrador");
                return false;
            }

            // Validar que el admin no tenga ya una asignación
            const existingAssignment = assignments.find(
                (a) => a.companyUser.id === currentAssignment.userId
            );
            if (existingAssignment) {
                setShowError("Este administrador ya tiene una asignación existente");
                return false;
            }

            return true;
        }

        if (currentStep === 'select_terminal') {
            if (!currentAssignment.terminalId) {
                setShowError("Debe seleccionar una terminal");
                return false;
            }
            return true;
        }

        if (currentStep === 'select_caja') {
            if (!currentAssignment.cashId) {
                setShowError("Debe seleccionar una caja");
                return false;
            }
            return true;
        }

        return false;
    };

    // Asignar terminal y obtener el ID de la asignación creada
    const handleAssignTerminal = async (): Promise<string | null> => {
        try {
            const response = await assignedTerminalMutation.mutateAsync({
                userId: currentAssignment.userId,
                terminalId: currentAssignment.terminalId
            });

            // La respuesta debería ser del tipo TerminalAssignmentResponse
            const assignmentResponse = response as TerminalAssignmentResponse;
            return assignmentResponse.id;
        } catch (error) {
            setShowError("Error al asignar terminal. Intente nuevamente.");
            console.error("Error assigning terminal:", error);
            return null;
        }
    };

    // Asignar caja usando el ID de la asignación creada
    const handleAssignCash = async (assignmentId: string): Promise<boolean> => {
        try {
            await assignedCashMutation.mutateAsync({
                id: assignmentId,
                userId: currentAssignment.userId,
                cashId: currentAssignment.cashId
            });
            return true;
        } catch (error) {
            setShowError("Error al asignar caja. Intente nuevamente.");
            console.error("Error assigning cash:", error);
            return false;
        }
    };

    // Manejar siguiente paso con lógica de guardado
    const handleNextStep = async () => {
        if (currentStep === 'select_admin') {
            if (!validateCurrentStep()) return;
            goToStep('select_type');
        } else if (currentStep === 'select_type') {
            if (assignmentType === 'terminal_only' || assignmentType === 'both') {
                goToStep('select_terminal');
            }
        } else if (currentStep === 'select_terminal') {
            if (!validateCurrentStep()) return;

            if (assignmentType === 'terminal_only') {
                // Si es solo terminal, asignar terminal y finalizar
                setIsSaving(true);
                goToStep('assigning_terminal');

                const assignmentId = await handleAssignTerminal();
                setIsSaving(false);

                if (assignmentId) {
                    onSuccess?.();
                    onClose();
                } else {
                    goToStep('select_terminal'); // Volver si hubo error
                }
            } else if (assignmentType === 'both') {
                // Si es ambos, ir a seleccionar caja
                goToStep('select_caja');
            }
        } else if (currentStep === 'select_caja') {
            if (!validateCurrentStep()) return;

            // Primero asignar terminal para obtener el ID
            setIsSaving(true);
            goToStep('assigning_terminal');

            const assignmentId = await handleAssignTerminal();

            if (assignmentId) {
                // Luego asignar caja con el ID obtenido
                goToStep('assigning_caja');
                const cashAssigned = await handleAssignCash(assignmentId);

                setIsSaving(false);

                if (cashAssigned) {
                    onSuccess?.();
                    onClose();
                } else {
                    goToStep('select_caja'); // Volver si hubo error
                }
            } else {
                setIsSaving(false);
                goToStep('select_terminal'); // Volver si hubo error con terminal
            }
        }
    };

    // Retroceder al paso anterior
    const handlePrevStep = () => {
        if (currentStep === 'select_type') {
            goToStep('select_admin');
        } else if (currentStep === 'select_terminal') {
            goToStep('select_type');
        } else if (currentStep === 'select_caja') {
            goToStep('select_terminal');
        } else if (currentStep === 'assigning_terminal' || currentStep === 'assigning_caja') {
            // Si estamos asignando, volver al paso anterior según el tipo
            if (assignmentType === 'terminal_only') {
                goToStep('select_terminal');
            } else {
                goToStep('select_caja');
            }
        }
    };

    // Estado de carga de mutaciones
    const isSavingMutation = assignedTerminalMutation.isPending || assignedCashMutation.isPending || isSaving;

    // Renderizar indicador de pasos
    const renderStepIndicator = () => {
        const steps = [
            { key: 'select_admin', label: 'Administrador' },
            { key: 'select_type', label: 'Tipo' },
            { key: 'select_terminal', label: 'Terminal' },
            { key: 'select_caja', label: 'Caja', optional: assignmentType === 'terminal_only' }
        ];

        return (
            <div className="flex items-center justify-between mb-6">
                {steps.map((step, index) => {
                    const isActive = currentStep === step.key;
                    const isCompleted =
                        (step.key === 'select_admin' && currentStep !== 'select_admin') ||
                        (step.key === 'select_type' && (currentStep === 'select_terminal' || currentStep === 'select_caja' || currentStep === 'assigning_terminal' || currentStep === 'assigning_caja')) ||
                        (step.key === 'select_terminal' && (currentStep === 'select_caja' || currentStep === 'assigning_terminal' || currentStep === 'assigning_caja')) ||
                        (step.key === 'select_caja' && (currentStep === 'assigning_terminal' || currentStep === 'assigning_caja'));

                    // Omitir paso de caja si es solo terminal
                    if (step.optional && assignmentType === 'terminal_only') return null;

                    return (
                        <div key={step.key} className="flex items-center">
                            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${isActive ? 'bg-blue-500 text-white' : isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                {isCompleted ? (
                                    <Check size={16} />
                                ) : (
                                    <span>{index + 1}</span>
                                )}
                            </div>
                            <span className={`ml-2 text-sm ${isActive ? 'font-medium text-blue-500' : 'text-gray-600'}`}>
                                {step.label}
                            </span>
                            {index < steps.length - 1 && (!step.optional || assignmentType !== 'terminal_only') && (
                                <div className="mx-2 w-8 h-px bg-gray-300"></div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    // Renderizar contenido según el paso actual
    const renderStepContent = () => {
        // Pasos de asignación (carga)
        if (currentStep === 'assigning_terminal') {
            return (
                <div className="text-center py-8">
                    <Loader2 size={48} className="mx-auto mb-4 animate-spin" style={{ color: theme.palette.primary.main }} />
                    <h3 className="text-lg font-medium mb-2">Asignando Terminal</h3>
                    <p className="text-gray-600">
                        Estamos asignando la terminal "{getTerminalName(currentAssignment.terminalId)}" al administrador...
                    </p>
                </div>
            );
        }

        if (currentStep === 'assigning_caja') {
            return (
                <div className="text-center py-8">
                    <Loader2 size={48} className="mx-auto mb-4 animate-spin" style={{ color: theme.palette.primary.main }} />
                    <h3 className="text-lg font-medium mb-2">Asignando Caja</h3>
                    <p className="text-gray-600">
                        Estamos asignando la caja "{getCajaName(currentAssignment.cashId)}" al administrador...
                    </p>
                    <div className="mt-4 p-3 rounded-lg inline-block" style={{
                        backgroundColor: theme.palette.info.main + "10",
                        border: `1px solid ${theme.palette.info.main}20`,
                    }}>
                        <p className="text-sm">
                            Terminal asignada exitosamente. Ahora asignando caja...
                        </p>
                    </div>
                </div>
            );
        }

        // Pasos de selección
        return (
            <div className="space-y-6">
                {/* Paso 1: Selección de Administrador */}
                {currentStep === 'select_admin' && (
                    <div>
                        <label className=" text-sm font-medium mb-3 flex items-center gap-2">
                            <User size={16} />
                            Seleccionar usuario *
                        </label>
                        <div className="space-y-2">
                            {isLoadingAdmins ? (
                                <div className="text-center py-4">
                                    <Loader2 size={20} className="mx-auto animate-spin" />
                                    <p className="text-sm mt-2">
                                        Cargando usuarios...
                                    </p>
                                </div>
                            ) : (
                                <select
                                    value={currentAssignment.userId}
                                    onChange={(e) => handleAdminChange(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <option value="">Seleccionar usuarios...</option>
                                    {adminsData
                                        ?.filter((admin) => admin.isActive)
                                        .filter(
                                            (admin) =>
                                                !assignments.find((a) => a.companyUser.id === admin.id)
                                        )
                                        .map((admin) => (
                                            <option key={admin.id} value={admin.id}>
                                                {getAdminDisplayName(admin)} ({admin.email}) - {admin.role}
                                            </option>
                                        ))}
                                </select>
                            )}
                            {currentAssignment.userId && (
                                <div className="mt-2 p-3 rounded-lg" style={{
                                    backgroundColor: theme.palette.info.main + "10",
                                    border: `1px solid ${theme.palette.info.main}20`,
                                }}>
                                    <p className="text-sm font-medium">
                                        Administrador seleccionado: {getAdminDisplayName(getSelectedAdmin())}
                                    </p>
                                    <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                        {getSelectedAdmin()?.email} • {getSelectedAdmin()?.role}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Paso 2: Selección del tipo de asignación */}
                {currentStep === 'select_type' && (
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Tipo de Asignación *
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button
                                onClick={() => handleTypeChange('terminal_only')}
                                className={`p-6 rounded-lg text-center transition-all ${assignmentType === 'terminal_only'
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
                                <Building size={32} className="mx-auto mb-3" />
                                <p className="font-medium text-lg">Solo Terminal</p>
                                <p className="text-sm mt-2" style={{ color: theme.palette.text.secondary }}>
                                    Asignar solo una terminal al administrador
                                </p>
                            </button>

                            <button
                                onClick={() => handleTypeChange('both')}
                                className={`p-6 rounded-lg text-center transition-all ${assignmentType === 'both'
                                    ? 'ring-2 ring-green-500'
                                    : 'hover:opacity-90'
                                    }`}
                                style={{
                                    backgroundColor: assignmentType === 'both'
                                        ? theme.palette.success.main + "20"
                                        : theme.palette.action.hover,
                                    border: `1px solid ${assignmentType === 'both'
                                        ? theme.palette.success.main
                                        : theme.palette.divider
                                        }`,
                                }}
                            >
                                <div className="flex justify-center mb-3">
                                    <Building size={24} className="mr-2" />
                                    <ArrowRight size={20} className="mx-1" />
                                    <CreditCard size={24} className="ml-2" />
                                </div>
                                <p className="font-medium text-lg">Terminal y Caja</p>
                                <p className="text-sm mt-2" style={{ color: theme.palette.text.secondary }}>
                                    Asignar terminal primero, luego una caja de esa terminal
                                </p>
                            </button>
                        </div>

                        <div className="mt-4 p-3 rounded-lg" style={{
                            backgroundColor: theme.palette.info.main + "10",
                            border: `1px solid ${theme.palette.info.main}20`,
                        }}>
                            <p className="text-sm">
                                <strong>Importante:</strong> Siempre se debe asignar primero una terminal.
                                Para asignar una caja, primero se asigna su terminal correspondiente.
                            </p>
                        </div>
                    </div>
                )}

                {/* Paso 3: Selección de Terminal */}
                {currentStep === 'select_terminal' && (
                    <div>
                        <label className="block text-sm font-medium mb-3 flex items-center gap-2">
                            <Building size={16} />
                            Seleccionar Terminal *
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

                {/* Paso 4: Selección de Caja (solo para tipo 'both') */}
                {currentStep === 'select_caja' && assignmentType === 'both' && (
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
                                    Cajas de: {getTerminalName(currentAssignment.terminalId)}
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

                {/* Resumen de asignación */}
                {(currentAssignment.userId || currentAssignment.terminalId || currentAssignment.cashId) && (
                    <div
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.action.hover }}
                    >
                        <h3 className="font-medium mb-3">Resumen de Asignación</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span style={{ color: theme.palette.text.secondary }}>
                                    Administrador:
                                </span>
                                <span className="font-medium">
                                    {getAdminDisplayName(getSelectedAdmin())}
                                </span>
                            </div>
                            {currentStep !== 'select_admin' && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Tipo:
                                    </span>
                                    <span className="font-medium">
                                        {assignmentType === 'terminal_only' ? 'Solo Terminal' : 'Terminal y Caja'}
                                    </span>
                                </div>
                            )}
                            {currentAssignment.terminalId && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Terminal:
                                    </span>
                                    <span className="font-medium">
                                        {getTerminalName(currentAssignment.terminalId)}
                                    </span>
                                </div>
                            )}
                            {currentAssignment.cashId && (
                                <div className="flex justify-between">
                                    <span style={{ color: theme.palette.text.secondary }}>
                                        Caja:
                                    </span>
                                    <span className="font-medium">
                                        {getCajaName(currentAssignment.cashId)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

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
                    Nueva Asignación
                </h2>

                {renderStepIndicator()}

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

                {renderStepContent()}

                <div className="flex justify-between gap-3 mt-8">
                    <div>
                        {(currentStep === 'select_type' || currentStep === 'select_terminal' || currentStep === 'select_caja') && (
                            <button
                                onClick={handlePrevStep}
                                disabled={isSavingMutation}
                                className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                                style={{
                                    backgroundColor: theme.palette.action.hover,
                                    color: theme.palette.text.primary,
                                }}
                            >
                                Atrás
                            </button>
                        )}
                    </div>

                    <div className="flex gap-3">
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

                        {currentStep !== 'assigning_terminal' && currentStep !== 'assigning_caja' && (
                            <button
                                onClick={handleNextStep}
                                disabled={isSavingMutation ||
                                    (currentStep === 'select_admin' && !currentAssignment.userId) ||
                                    (currentStep === 'select_terminal' && !currentAssignment.terminalId) ||
                                    (currentStep === 'select_caja' && !currentAssignment.cashId)}
                                className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{ backgroundColor: theme.palette.primary.main }}
                            >
                                {currentStep === 'select_caja' ||
                                    (currentStep === 'select_terminal' && assignmentType === 'terminal_only') ? (
                                    <>
                                        <Save size={18} />
                                        Crear Asignación
                                    </>
                                ) : (
                                    <>
                                        Continuar
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateAssignmentModal;