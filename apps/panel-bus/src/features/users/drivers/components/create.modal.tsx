import { useTheme } from "@mui/material";
import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { useCreateDriver } from "../hooks/useDriver";
import type { CreateDriver } from "../types/drivet.type";

interface CreateDriverModalProps {
    open: boolean;
    onClose: () => void;
    buses: {
        id: string;
        plate: string;
    }[];
}

const initialForm: CreateDriver = {
    name: "",
    licencia: "",
    telefono: "",
    busId: "",
};

export function CreateDriversModal({
    open,
    onClose,
    buses,
}: CreateDriverModalProps) {
    const theme = useTheme();
    const createDriverMutation = useCreateDriver();

    const [form, setForm] = useState<CreateDriver>(initialForm);
    const [localError, setLocalError] = useState("");

    const loading = createDriverMutation.isPending;

    if (!open) return null;

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (localError) setLocalError("");
    };

    const validateForm = () => {
        if (!form.name.trim()) {
            setLocalError("El nombre del chofer es requerido");
            return false;
        }
        if (!form.licencia.trim()) {
            setLocalError("El número de licencia es requerido");
            return false;
        }
        if (!form.telefono.trim()) {
            setLocalError("El teléfono es requerido");
            return false;
        }
        if (!form.busId) {
            setLocalError("Debe seleccionar un bus");
            return false;
        }
        return true;
    };

    const handleSave = () => {
        if (!validateForm()) return;

        createDriverMutation.mutate(form, {
            onSuccess: () => {
                setForm(initialForm);
                setLocalError("");
                onClose();
            },
            onError: (error) => {
                setLocalError(error.message || "Error al crear el chofer");
            },
        });
    };

    const handleClose = () => {
        setForm(initialForm);
        setLocalError("");
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto"
            onClick={handleClose}
        >
            <div
                className="w-full max-w-2xl rounded-xl p-6 max-h-[95vh] overflow-y-auto"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold mb-6">Nuevo Chofer</h2>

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

                {/* Formulario en grid de 2 columnas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Nombre *
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="Ej: Juan Pérez"
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                            }}
                        />
                    </div>

                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Licencia *
                        </label>
                        <input
                            type="text"
                            name="licencia"
                            value={form.licencia}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="Ej: A1B2C3D4"
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                            }}
                        />
                    </div>

                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Teléfono *
                        </label>
                        <input
                            type="text"
                            name="telefono"
                            value={form.telefono}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="Ej: 999888777"
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                            }}
                        />
                    </div>

                    <div>
                        <label
                            className="block text-sm font-medium mb-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Bus (Placa) *
                        </label>
                        <select
                            name="busId"
                            value={form.busId}
                            onChange={handleChange}
                            disabled={loading}
                            className="w-full px-3 py-2 rounded-lg outline-none"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                backgroundColor: theme.palette.background.default,
                                color: theme.palette.text.primary,
                            }}
                        >
                            <option value="">Seleccione un bus</option>
                            {buses.map((bus) => (
                                <option key={bus.id} value={bus.id}>
                                    {bus.plate}
                                </option>
                            ))}
                        </select>
                        {buses.length === 0 && (
                            <p className="text-xs mt-1" style={{ color: theme.palette.warning.main }}>
                                No hay buses disponibles. Cree un bus primero.
                            </p>
                        )}
                    </div>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-3 mt-8">
                    <button
                        onClick={handleClose}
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
                            "Crear Chofer"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}