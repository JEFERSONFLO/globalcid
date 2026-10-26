import {
    DirectionsCar as CarIcon,
    Edit as EditIcon,
    SwapHoriz as SwapHorizIcon
} from "@mui/icons-material";
import { useTheme } from "@mui/material";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetRadius, useUpdateRadius } from "../hook/useRoute";
import type { UpdateRadiusDto } from "../service/route.service";

interface ConfigRouteRadiusProps {
    open: boolean;
    onClose: () => void;
    showSnackbar: (message: string, severity: 'success' | 'error') => void;
}

const ConfigRouteRadius = ({ open, onClose, showSnackbar }: ConfigRouteRadiusProps) => {
    const theme = useTheme();
    const [isEditingConfig, setIsEditingConfig] = useState(false);
    const [showInKm, setShowInKm] = useState(false);
    const { data: radiusData } = useGetRadius();
    const updateRadiusMutation = useUpdateRadius();
    const [configForm, setConfigForm] = useState({
        maxDistance: 100000, // Valor por defecto en metros
    });

    // Cargar datos cuando se abre el modal
    useEffect(() => {
        if (open && radiusData) {
            setConfigForm({ maxDistance: radiusData.RADIUS_METERS });
        }
    }, [open, radiusData]);

    const handleConfigFormChange = (field: keyof typeof configForm, value: any) => {
        setConfigForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSaveConfig = () => {
        try {
            const updateData: UpdateRadiusDto = {
                RADIUS_METERS: configForm.maxDistance
            };

            updateRadiusMutation.mutate(updateData, {
                onSuccess: () => {
                    setIsEditingConfig(false);
                    showSnackbar('Configuración actualizada exitosamente', 'success');
                    onClose();
                },
                onError: () => {
                    showSnackbar('Error al actualizar la configuración', 'error');
                }
            });
        } catch (error) {
            showSnackbar('Error al actualizar la configuración', 'error');
        }
    };

    const handleCancel = () => {
        // Restaurar valores originales al cancelar
        if (radiusData) {
            setConfigForm({ maxDistance: radiusData.RADIUS_METERS });
        }
        setIsEditingConfig(false);
    };

    const handleClose = () => {
        if (!updateRadiusMutation.isPending) {
            if (isEditingConfig) {
                handleCancel();
            }
            onClose();
        }
    };

    const toggleUnit = () => {
        if (isEditingConfig) {
            // Convertir el valor actual al cambiar de unidad
            const currentValue = configForm.maxDistance;
            if (showInKm) {
                // Cambiando de km a metros
                setConfigForm(prev => ({
                    ...prev,
                    maxDistance: currentValue * 1000
                }));
            } else {
                // Cambiando de metros a km
                setConfigForm(prev => ({
                    ...prev,
                    maxDistance: currentValue / 1000
                }));
            }
        }
        setShowInKm(!showInKm);
    };

    // Obtener el valor a mostrar según la unidad seleccionada
    const getDisplayValue = () => {
        if (!radiusData) return 0;
        const value = isEditingConfig ? configForm.maxDistance : radiusData.RADIUS_METERS;
        return showInKm ? value / 1000 : value;
    };

    // Obtener el step según la unidad
    const getStep = () => showInKm ? 0.1 : 1;

    // Obtener el placeholder según la unidad
    const getPlaceholder = () => showInKm ? "0.0" : "0";

    // Obtener la etiqueta de la unidad
    const getUnitLabel = () => showInKm ? "km" : "m";

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={handleClose}
        >
            <div
                className="w-full max-w-lg max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderRadius: "12px",
                    border: `1px solid ${theme.palette.divider}`,
                }}
            >
                {/* Header */}
                <div
                    className="flex items-center justify-between px-6 py-4 border-b"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <div className="flex items-center gap-2">
                        <CarIcon sx={{ color: theme.palette.primary.main }} />
                        <h2
                            className="text-xl font-semibold"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Configuración de Radio de Distancia
                        </h2>
                    </div>
                    <button
                        onClick={handleClose}
                        disabled={updateRadiusMutation.isPending}
                        className="p-1 rounded-md hover:opacity-70 transition-opacity disabled:opacity-50"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: "calc(90vh - 140px)" }}>
                    {/* Campo de configuración */}
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-1">
                            <label
                                className="block text-sm font-medium"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Radio de Distancia Máxima
                            </label>
                            <button
                                type="button"
                                onClick={toggleUnit}
                                disabled={!isEditingConfig || updateRadiusMutation.isPending}
                                className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-all disabled:opacity-50"
                                style={{
                                    backgroundColor: theme.palette.action.hover,
                                    color: theme.palette.text.secondary,
                                }}
                            >
                                <SwapHorizIcon fontSize="small" />
                                {showInKm ? "Ver en metros" : "Ver en kilómetros"}
                            </button>
                        </div>
                        <div className="relative">
                            <input
                                type="number"
                                value={getDisplayValue()}
                                onChange={(e) => {
                                    const value = parseFloat(e.target.value);
                                    if (!isNaN(value)) {
                                        // Guardar siempre en metros internamente
                                        const valueInMeters = showInKm ? value * 1000 : value;
                                        handleConfigFormChange('maxDistance', valueInMeters);
                                    }
                                }}
                                disabled={!isEditingConfig || updateRadiusMutation.isPending}
                                className="w-full rounded-lg p-2.5 pr-12 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    border: `1px solid ${theme.palette.divider}`,
                                    color: theme.palette.text.primary,
                                }}
                                placeholder={getPlaceholder()}
                                step={getStep()}
                                min="0"
                            />
                            <span
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                {getUnitLabel()}
                            </span>
                        </div>
                        <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                            Distancia máxima entre conductor y pasajero para asignación de rutas
                        </p>
                    </div>

                    {/* Resumen de Configuración Actual */}
                    {!isEditingConfig && radiusData && (
                        <div
                            className="p-4 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <p
                                className="text-sm font-semibold mb-2"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Configuración Actual
                            </p>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <CarIcon sx={{ color: theme.palette.text.secondary, fontSize: 20 }} />
                                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                        <strong>Radio de distancia máxima:</strong>{' '}
                                        {radiusData.RADIUS_METERS.toLocaleString()} metros
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 pl-7">
                                    <p className="text-xs" style={{ color: theme.palette.text.disabled }}>
                                        Equivalente a {(radiusData.RADIUS_METERS / 1000).toFixed(1)} kilómetros
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Estado de carga mientras se obtienen los datos */}
                    {!radiusData && (
                        <div className="flex justify-center py-8">
                            <Loader2 size={32} className="animate-spin" style={{ color: theme.palette.primary.main }} />
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div
                    className="flex items-center justify-end gap-3 px-6 py-4 border-t"
                    style={{
                        borderColor: theme.palette.divider,
                        backgroundColor: theme.palette.background.paper,
                    }}
                >
                    {!isEditingConfig ? (
                        <button
                            onClick={() => setIsEditingConfig(true)}
                            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all flex items-center gap-2"
                            style={{
                                backgroundColor: theme.palette.primary.main,
                            }}
                        >
                            <EditIcon fontSize="small" />
                            Editar
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={updateRadiusMutation.isPending}
                                className="px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{
                                    color: theme.palette.text.secondary,
                                    backgroundColor: theme.palette.action.hover,
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveConfig}
                                disabled={updateRadiusMutation.isPending}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                style={{
                                    backgroundColor: theme.palette.primary.main,
                                }}
                            >
                                {updateRadiusMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                                {updateRadiusMutation.isPending ? "Guardando..." : "Guardar"}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ConfigRouteRadius;