import { useTheme } from "@mui/material/styles";
import {
    Plus,
    X,
    FileText // Ícono por defecto
} from "lucide-react";
import { useNavigate } from "react-router";
import { useState, useMemo } from "react";
import { appRoutes, type RouteItem } from "../../../routers/routes";
import { useQuickAccesses, useCreateQuickAccess, useDeleteQuickAccess } from "../hook/useDashboard";

import React from "react";
import type { QuickAccess, QuickAccessCreateDto } from "../types/types";

interface QuickActionsWidgetProps {
    actions?: QuickAccess[];
}

// Función para obtener el nombre del ícono basado en el componente
const getIconNameFromComponent = (routeIcon: React.ReactNode): string => {
    if (React.isValidElement(routeIcon)) {
        const elementType = (routeIcon as any).type;
        if (elementType?.displayName) {
            return elementType.displayName;
        }
        // Intentar extraer el nombre del tipo
        const typeName = elementType?.name || elementType?.displayName;
        if (typeName) {
            return typeName;
        }
    }
    return "FileText";
};

export default function QuickActionsWidget({
    actions = []
}: QuickActionsWidgetProps) {
    const theme = useTheme();
    const navigate = useNavigate();
    const [showAddMenu, setShowAddMenu] = useState(false);

    // Hooks para las operaciones de accesos rápidos
    const { data: serverActions = [], isLoading, error } = useQuickAccesses();
    const createQuickAccessMutation = useCreateQuickAccess();
    const deleteQuickAccessMutation = useDeleteQuickAccess();

    // Determinar qué datos mostrar (prop vs servidor)
    const displayActions = actions.length > 0 ? actions : serverActions;

    // Obtener todas las rutas disponibles para agregar (planas)
    const allAvailableRoutes = useMemo(() => {
        return appRoutes.flatMap(route =>
            route.children ? [route, ...route.children] : [route]
        ).filter(route =>
            !displayActions.some(action => action.path === route.path)
        );
    }, [displayActions]);

    const handleActionClick = (path: string) => {
        navigate(path);
    };

    const addQuickAction = (route: RouteItem) => {
        const quickAccessData: QuickAccessCreateDto = {
            key: route.id,
            label: route.label,
            icon: getIconNameFromComponent(route.icon),
            path: route.path,
            description: `Ir a ${route.label.toLowerCase()}`,
            order: displayActions.length // Orden basado en la posición actual
        };

        createQuickAccessMutation.mutate(quickAccessData, {
            onSuccess: () => {
                setShowAddMenu(false);
            },
            onError: (error) => {
                console.error("Error al crear acceso rápido:", error);
            }
        });
    };

    const removeQuickAction = (actionId: string, event: React.MouseEvent) => {
        event.stopPropagation();
        deleteQuickAccessMutation.mutate(actionId, {
            onError: (error) => {
                console.error("Error al eliminar acceso rápido:", error);
            }
        });
    };

    // Función para renderizar el ícono de una ruta
    const renderRouteIcon = (route: RouteItem) => {
        return (
            <div style={{ color: theme.palette.primary.main }}>
                {route.icon}
            </div>
        );
    };

    // Estados de carga y error
    if (isLoading) {
        return (
            <div
                className="rounded-xl border p-4 shadow-lg h-full flex flex-col"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <h3
                    className="text-base font-bold mb-4"
                    style={{ color: theme.palette.text.primary }}
                >
                    Navegación Rápida
                </h3>
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="rounded-xl border p-4 shadow-lg h-full flex flex-col"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <h3
                    className="text-base font-bold mb-4"
                    style={{ color: theme.palette.text.primary }}
                >
                    Navegación Rápida
                </h3>
                <div className="flex-1 flex items-center justify-center text-red-500 text-sm">
                    Error al cargar los accesos rápidos
                </div>
            </div>
        );
    }

    return (
        <div
            className="rounded-xl border p-4 shadow-lg h-full transition-all duration-300 hover:shadow-xl overflow-auto"
            style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
            }}
        >
            <div className="flex items-center justify-between mb-4">
                <h3
                    className="text-base font-bold"
                    style={{ color: theme.palette.text.primary }}
                >
                    Navegación Rápida
                </h3>
                <div className="flex items-center gap-2">
                    <div
                        className="w-1.5 h-1.5 rounded-full animate-pulse"
                        style={{ backgroundColor: theme.palette.primary.main }}
                    ></div>
                    <button
                        onClick={() => setShowAddMenu(!showAddMenu)}
                        disabled={createQuickAccessMutation.isPending}
                        className="p-1 rounded-lg transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.contrastText,
                        }}
                    >
                        <Plus className="h-3 w-3" />
                    </button>
                </div>
            </div>

            {/* Menú para agregar accesos */}
            {showAddMenu && (
                <div
                    className="mb-4 p-3 rounded-lg border"
                    style={{
                        backgroundColor: theme.palette.background.default,
                        borderColor: theme.palette.divider,
                    }}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold" style={{ color: theme.palette.text.primary }}>
                            Agregar acceso directo
                        </span>
                        <button
                            onClick={() => setShowAddMenu(false)}
                            disabled={createQuickAccessMutation.isPending}
                            className="p-0.5 rounded disabled:opacity-50"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                        {allAvailableRoutes.map(route => (
                            <button
                                key={route.id}
                                onClick={() => addQuickAction(route)}
                                disabled={createQuickAccessMutation.isPending}
                                className="w-full text-left p-2 rounded text-xs transition-colors hover:bg-opacity-50 disabled:opacity-50"
                                style={{
                                    color: theme.palette.text.primary,
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    {renderRouteIcon(route)}
                                    <span>{route.label}</span>
                                </div>
                            </button>
                        ))}
                        {allAvailableRoutes.length === 0 && (
                            <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                Todas las rutas agregadas
                            </span>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 gap-3">
                {displayActions.map((action) => (
                    <div
                        key={action.id}
                        className="group cursor-pointer relative"
                        onClick={() => handleActionClick(action.path)}
                    >
                        {/* Botón eliminar */}
                        <button
                            onClick={(e) => removeQuickAction(action.id, e)}
                            disabled={deleteQuickAccessMutation.isPending}
                            className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 p-0.5 rounded-full disabled:opacity-50"
                            style={{
                                backgroundColor: theme.palette.error.main,
                                color: theme.palette.error.contrastText,
                            }}
                        >
                            <X className="h-2.5 w-2.5" />
                        </button>

                        <div
                            className="rounded-lg p-3 transition-all duration-300 border group-hover:scale-[1.02] group-hover:shadow-md"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                borderColor: theme.palette.divider,
                            }}
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className="flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 group-hover:scale-110"
                                    style={{
                                        backgroundColor: `${theme.palette.primary.main}15`,
                                    }}
                                >
                                    <FileText
                                        className="h-5 w-5 transition-colors duration-300"
                                        style={{
                                            color: theme.palette.primary.main
                                        }}
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4
                                        className="font-semibold text-xs mb-0.5 transition-colors duration-300 group-hover:text-primary"
                                        style={{ color: theme.palette.text.primary }}
                                    >
                                        {action.label}
                                    </h4>
                                    <p
                                        className="text-[10px] leading-tight transition-colors duration-300"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {action.description || `Ir a ${action.label.toLowerCase()}`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-3 border-t text-center">
                <span
                    className="text-[10px] font-medium"
                    style={{ color: theme.palette.text.secondary }}
                >
                    {displayActions.length} accesos directos • Click en + para agregar más
                </span>
            </div>
        </div>
    );
}
