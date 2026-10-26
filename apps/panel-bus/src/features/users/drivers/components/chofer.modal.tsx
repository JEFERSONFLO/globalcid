import { useTheme } from "@mui/material";
import { AlertCircle, Loader2, Pencil, Save, X } from "lucide-react";
import { useState } from "react";
import { useUpdateDriver } from "../hooks/useDriver";
import type { DriverResponse } from "../types/drivet.type";

interface DriverModalProps {
    open: boolean;
    onClose: () => void;
    driver: DriverResponse | null;
    onSuccess?: () => void;
}

export function DriversModal({ open, onClose, driver, onSuccess }: DriverModalProps) {
    const theme = useTheme();
    const updateDriverMutation = useUpdateDriver();
    const [isEditing, setIsEditing] = useState(false);
    const [localError, setLocalError] = useState("");

    const [formData, setFormData] = useState({
        name: driver?.name || "",
        licencia: driver?.licencia || "",
        telefono: driver?.telefono || "",
    });

    const loading = updateDriverMutation.isPending;

    if (!open || !driver) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (localError) setLocalError("");
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            setLocalError("El nombre del chofer es requerido");
            return false;
        }
        if (!formData.licencia.trim()) {
            setLocalError("El número de licencia es requerido");
            return false;
        }
        if (!formData.telefono.trim()) {
            setLocalError("El teléfono es requerido");
            return false;
        }
        return true;
    };

    const handleSave = () => {
        if (!validateForm()) return;

        updateDriverMutation.mutate(
            {
                id: driver.id,
                data: formData,
            },
            {
                onSuccess: () => {
                    setIsEditing(false);
                    setLocalError("");
                    onSuccess?.();
                },
                onError: (error) => {
                    setLocalError(error.message || "Error al actualizar el chofer");
                },
            }
        );
    };

    const handleCancelEdit = () => {
        setFormData({
            name: driver.name,
            licencia: driver.licencia,
            telefono: driver.telefono,
        });
        setIsEditing(false);
        setLocalError("");
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("es-PE", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto"
            onClick={onClose}
        >
            <div
                className="w-full max-w-2xl rounded-xl p-6 max-h-[95vh] overflow-y-auto"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* HEADER */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">
                        {isEditing ? "Editar Chofer" : "Detalles del Chofer"}
                    </h2>
                    <div className="flex gap-2">
                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="p-2 rounded-lg transition-colors"
                                style={{
                                    backgroundColor: theme.palette.primary.main,
                                    color: "#fff",
                                }}
                            >
                                <Pencil size={18} />
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg transition-colors"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.secondary,
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {localError && (
                    <div
                        className="mb-4 p-3 rounded-lg flex items-center gap-2"
                        style={{
                            backgroundColor: theme.palette.error.main + "20",
                            color: theme.palette.error.main,
                        }}
                    >
                        <AlertCircle size={18} />
                        <span>{localError}</span>
                    </div>
                )}

                {/* INFORMACIÓN DEL CHOFER */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                    {/* Nombre */}
                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Nombre {isEditing && "*"}
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            disabled={!isEditing || loading}
                            placeholder="Nombre del chofer"
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: isEditing
                                    ? theme.palette.background.default
                                    : theme.palette.action.hover,
                                color: theme.palette.text.primary,
                                cursor: isEditing ? "text" : "not-allowed",
                            }}
                        />
                    </div>

                    {/* Licencia */}
                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Licencia {isEditing && "*"}
                        </label>
                        <input
                            type="text"
                            name="licencia"
                            value={formData.licencia}
                            onChange={handleChange}
                            disabled={!isEditing || loading}
                            placeholder="Número de licencia"
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: isEditing
                                    ? theme.palette.background.default
                                    : theme.palette.action.hover,
                                color: theme.palette.text.primary,
                                cursor: isEditing ? "text" : "not-allowed",
                            }}
                        />
                    </div>

                    {/* Teléfono */}
                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Teléfono {isEditing && "*"}
                        </label>
                        <input
                            type="text"
                            name="telefono"
                            value={formData.telefono}
                            onChange={handleChange}
                            disabled={!isEditing || loading}
                            placeholder="Teléfono"
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: isEditing
                                    ? theme.palette.background.default
                                    : theme.palette.action.hover,
                                color: theme.palette.text.primary,
                                cursor: isEditing ? "text" : "not-allowed",
                            }}
                        />
                    </div>

                    {/* Bus (solo lectura) */}
                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Bus Asignado
                        </label>
                        <input
                            type="text"
                            value={driver.bus?.plate || "Sin bus asignado"}
                            readOnly
                            className="w-full px-3 py-2 rounded-lg cursor-not-allowed"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                            disabled
                        />
                    </div>

                    {/* Fecha de creación (solo lectura) */}
                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Fecha de Registro
                        </label>
                        <input
                            type="text"
                            value={formatDate(driver.createdAt)}
                            readOnly
                            className="w-full px-3 py-2 rounded-lg cursor-not-allowed"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                            disabled
                        />
                    </div>
                </div>

                {/* FOOTER - Botones de acción */}
                <div className="flex justify-end gap-3 mt-8">
                    {isEditing ? (
                        <>
                            <button
                                onClick={handleCancelEdit}
                                disabled={loading}
                                className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                                style={{
                                    backgroundColor: theme.palette.action.hover,
                                    color: theme.palette.text.primary,
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50"
                                style={{ backgroundColor: theme.palette.primary.main }}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Guardando...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Guardar Cambios
                                    </>
                                )}
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg font-medium"
                            style={{
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                            }}
                        >
                            Cerrar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}