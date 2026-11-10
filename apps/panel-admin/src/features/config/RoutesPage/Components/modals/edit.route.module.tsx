import { Loader2, MapPin, X } from "lucide-react";
import { useTheme } from "@mui/material";
import { useState, useEffect } from "react";
import { useUpdateRoute } from "../../hook/useRoute";
import type { Route } from "../../service/route.service";
import type { UpdateRouteDto } from "../../service/route.service";

interface EditRouteModalProps {
    route: Route;
    open: boolean;
    onClose: () => void;
    showSnackbar: (message: string, severity: 'success' | 'error') => void;
}

// Función para obtener coordenadas usando Nominatim (OpenStreetMap)
const getCoordinates = async (address: string): Promise<{ lat: number; lng: number } | null> => {
    try {
        const encodedAddress = encodeURIComponent(address);
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`
        );
        const data = await response.json();

        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
            };
        }
        return null;
    } catch (error) {
        console.error('Error obteniendo coordenadas:', error);
        return null;
    }
};

export const EditRouteModal = ({ open, onClose, route, showSnackbar }: EditRouteModalProps) => {
    const theme = useTheme();
    const updateRouteMutation = useUpdateRoute();
    const [isLoadingCoords, setIsLoadingCoords] = useState(false);

    // Estado del formulario basado en la ruta existente
    const [editRouteForm, setEditRouteForm] = useState<UpdateRouteDto>({
        name: '',
        origin: '',
        originLat: 0,
        originLng: 0,
        destination: '',
        destinationLat: 0,
        destinationLng: 0,
        costPerSeat: 0,
        active: true,
        tripMode: "QUICK",
    });

    // Actualizar el formulario cuando cambia la ruta
    useEffect(() => {
        if (route) {
            setEditRouteForm({
                name: route.name || '',
                origin: route.origin || '',
                originLat: route.originLat || 0,
                originLng: route.originLng || 0,
                destination: route.destination || '',
                destinationLat: route.destinationLat || 0,
                destinationLng: route.destinationLng || 0,
                costPerSeat: route.costPerSeat || 0,
                active: route.active !== undefined ? route.active : true,
                tripMode: route.allowBoth ? "BOTH" : route.tripMode || "QUICK",
            });
        }
    }, [route]);

    const tripModeLabels: Record<"RESERVED" | "QUICK" | "BOTH", string> = {
        RESERVED: "Solo reservas",
        QUICK: "Viaje inmediato",
        BOTH: "Reservas e inmediato",
    };

    // Función para obtener coordenadas de un lugar
    const fetchCoordinates = async (place: string, type: 'origin' | 'destination') => {
        if (!place || place.trim().length === 0) {
            showSnackbar('Ingresa un lugar válido', 'error');
            return;
        }

        setIsLoadingCoords(true);
        try {
            const coords = await getCoordinates(place);
            if (coords) {
                if (type === 'origin') {
                    setEditRouteForm(prev => ({
                        ...prev,
                        originLat: coords.lat,
                        originLng: coords.lng
                    }));
                } else {
                    setEditRouteForm(prev => ({
                        ...prev,
                        destinationLat: coords.lat,
                        destinationLng: coords.lng
                    }));
                }
                showSnackbar(`Coordenadas obtenidas para "${place}"`, 'success');
            } else {
                showSnackbar(`No se encontraron coordenadas para "${place}"`, 'error');
            }
        } catch (error) {
            showSnackbar('Error obteniendo coordenadas', 'error');
        } finally {
            setIsLoadingCoords(false);
        }
    };

    const handleEditRouteFormChange = (field: keyof UpdateRouteDto, value: any) => {
        setEditRouteForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleUpdateRoute = (e?: React.FormEvent) => {
        e?.preventDefault();

        if (!route) {
            showSnackbar('Error: Ruta no encontrada', 'error');
            return;
        }

        // Validaciones
        if (!editRouteForm.name || !editRouteForm.origin || !editRouteForm.destination ||
            editRouteForm.costPerSeat! <= 0 || editRouteForm.originLat === 0 ||
            editRouteForm.originLng === 0 || editRouteForm.destinationLat === 0 ||
            editRouteForm.destinationLng === 0) {
            showSnackbar('Por favor completa todos los campos obligatorios', 'error');
            return;
        }

        // Preparar datos para actualizar (solo campos que cambiaron)
        const updateData: UpdateRouteDto = {};

        if (editRouteForm.name !== route.name) updateData.name = editRouteForm.name;
        if (editRouteForm.origin !== route.origin) updateData.origin = editRouteForm.origin;
        if (editRouteForm.originLat !== route.originLat) updateData.originLat = editRouteForm.originLat;
        if (editRouteForm.originLng !== route.originLng) updateData.originLng = editRouteForm.originLng;
        if (editRouteForm.destination !== route.destination) updateData.destination = editRouteForm.destination;
        if (editRouteForm.destinationLat !== route.destinationLat) updateData.destinationLat = editRouteForm.destinationLat;
        if (editRouteForm.destinationLng !== route.destinationLng) updateData.destinationLng = editRouteForm.destinationLng;
        if (editRouteForm.costPerSeat !== route.costPerSeat) updateData.costPerSeat = editRouteForm.costPerSeat;
        if (editRouteForm.active !== route.active) updateData.active = editRouteForm.active;
        if (editRouteForm.tripMode !== (route.allowBoth ? "BOTH" : route.tripMode)) updateData.tripMode = editRouteForm.tripMode;

        // Si no hay cambios, mostrar mensaje y cerrar
        if (Object.keys(updateData).length === 0) {
            showSnackbar('No se detectaron cambios', 'error');
            return;
        }

        updateRouteMutation.mutate(
            { id: route.id, data: updateData },
            {
                onSuccess: () => {
                    showSnackbar('Ruta actualizada exitosamente', 'success');
                    onClose();
                },
                onError: () => {
                    showSnackbar('Error al actualizar la ruta', 'error');
                }
            }
        );
    };

    const handleClose = () => {
        if (!updateRouteMutation.isPending) {
            onClose();
        }
    };

    // Si el modal está cerrado o no hay ruta, no renderizar
    if (!open || !route) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={handleClose}
        >
            <div
                className="w-full max-w-6xl max-h-[90vh] overflow-hidden"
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
                    <h2
                        className="text-xl font-semibold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Editar Ruta
                    </h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleClose}
                            disabled={updateRouteMutation.isPending}
                            className="p-1 rounded-md hover:opacity-70 transition-opacity disabled:opacity-50"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: "calc(90vh - 140px)" }}>
                    {/* ID de la ruta (información) */}
                    <div
                        className="mb-4 p-3 rounded-lg"
                        style={{
                            backgroundColor: theme.palette.background.default,
                            border: `1px solid ${theme.palette.divider}`,
                        }}
                    >
                        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                            <strong>ID:</strong> {route.id}
                        </p>
                    </div>

                    {/* Formulario - Organizado en secciones lógicas */}
                    <form id="editRouteForm" onSubmit={handleUpdateRoute}>
                        {/* Primera fila: Información básica */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Nombre de Ruta *
                                </label>
                                <input
                                    type="text"
                                    value={editRouteForm.name}
                                    onChange={(e) => handleEditRouteFormChange('name', e.target.value)}
                                    disabled={updateRouteMutation.isPending}
                                    className="w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                    placeholder="Ej: Ruta Norte"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Origen *
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={editRouteForm.origin}
                                        onChange={(e) => handleEditRouteFormChange('origin', e.target.value)}
                                        disabled={updateRouteMutation.isPending}
                                        className="flex-1 rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${theme.palette.divider}`,
                                            color: theme.palette.text.primary,
                                        }}
                                        placeholder="Ej: Lima"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fetchCoordinates(editRouteForm.origin || '', 'origin')}
                                        disabled={isLoadingCoords || !editRouteForm.origin || updateRouteMutation.isPending}
                                        className="px-3 py-2 rounded-lg text-sm transition-all disabled:opacity-50 flex items-center gap-1"
                                        style={{
                                            backgroundColor: theme.palette.info.main,
                                            color: "#fff",
                                        }}
                                        title="Obtener coordenadas automáticamente"
                                    >
                                        {isLoadingCoords ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <MapPin size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Destino *
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={editRouteForm.destination}
                                        onChange={(e) => handleEditRouteFormChange('destination', e.target.value)}
                                        disabled={updateRouteMutation.isPending}
                                        className="flex-1 rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${theme.palette.divider}`,
                                            color: theme.palette.text.primary,
                                        }}
                                        placeholder="Ej: Trujillo"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fetchCoordinates(editRouteForm.destination || '', 'destination')}
                                        disabled={isLoadingCoords || !editRouteForm.destination || updateRouteMutation.isPending}
                                        className="px-3 py-2 rounded-lg text-sm transition-all disabled:opacity-50 flex items-center gap-1"
                                        style={{
                                            backgroundColor: theme.palette.info.main,
                                            color: "#fff",
                                        }}
                                        title="Obtener coordenadas automáticamente"
                                    >
                                        {isLoadingCoords ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <MapPin size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Costo por Asiento *
                                </label>
                                <div className="relative">
                                    <span
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        $
                                    </span>
                                    <input
                                        type="number"
                                        value={editRouteForm.costPerSeat}
                                        onChange={(e) => handleEditRouteFormChange('costPerSeat', parseFloat(e.target.value))}
                                        disabled={updateRouteMutation.isPending}
                                        className="w-full rounded-lg p-2.5 pl-7 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${theme.palette.divider}`,
                                            color: theme.palette.text.primary,
                                        }}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Segunda fila: Coordenadas - Agrupadas por origen/destino */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                            <div className="p-3 rounded-lg" style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}>
                                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: theme.palette.text.secondary }}>
                                    Coordenadas de Origen
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Latitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={editRouteForm.originLat}
                                            onChange={(e) => handleEditRouteFormChange('originLat', parseFloat(e.target.value))}
                                            disabled={updateRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-12.0464"
                                            step="any"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Longitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={editRouteForm.originLng}
                                            onChange={(e) => handleEditRouteFormChange('originLng', parseFloat(e.target.value))}
                                            disabled={updateRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-77.0428"
                                            step="any"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="p-3 rounded-lg" style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}>
                                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: theme.palette.text.secondary }}>
                                    Coordenadas de Destino
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Latitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={editRouteForm.destinationLat}
                                            onChange={(e) => handleEditRouteFormChange('destinationLat', parseFloat(e.target.value))}
                                            disabled={updateRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-12.0464"
                                            step="any"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Longitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={editRouteForm.destinationLng}
                                            onChange={(e) => handleEditRouteFormChange('destinationLng', parseFloat(e.target.value))}
                                            disabled={updateRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-77.0428"
                                            step="any"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tercera fila: Modo de viaje - Select más compacto */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Modo de Viaje *
                                </label>
                                <select
                                    value={editRouteForm.tripMode}
                                    onChange={(e) => handleEditRouteFormChange('tripMode', e.target.value as "RESERVED" | "QUICK" | "BOTH")}
                                    disabled={updateRouteMutation.isPending}
                                    className="w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    <option value="RESERVED">{tripModeLabels.RESERVED}</option>
                                    <option value="QUICK">{tripModeLabels.QUICK}</option>
                                    <option value="BOTH">{tripModeLabels.BOTH}</option>
                                </select>
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Estado
                                </label>
                                <select
                                    value={editRouteForm.active ? "true" : "false"}
                                    onChange={(e) => handleEditRouteFormChange('active', e.target.value === "true")}
                                    disabled={updateRouteMutation.isPending}
                                    className="w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    <option value="true">Activa</option>
                                    <option value="false">Inactiva</option>
                                </select>
                            </div>
                        </div>

                        <p className="text-xs mt-3" style={{ color: theme.palette.text.disabled }}>
                            * Campos obligatorios
                        </p>
                    </form>
                </div>

                {/* Footer */}
                <div
                    className="flex items-center justify-end gap-3 px-6 py-4 border-t"
                    style={{
                        borderColor: theme.palette.divider,
                        backgroundColor: theme.palette.background.paper,
                    }}
                >
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={updateRouteMutation.isPending}
                        className="px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            color: theme.palette.text.secondary,
                            backgroundColor: theme.palette.action.hover,
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="editRouteForm"
                        disabled={updateRouteMutation.isPending}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                        }}
                    >
                        {updateRouteMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                        {updateRouteMutation.isPending ? "Actualizando..." : "Actualizar Ruta"}
                    </button>
                </div>
            </div>
        </div>
    );
};
