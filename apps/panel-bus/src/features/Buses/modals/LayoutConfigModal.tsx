// LayoutConfigModal.tsx
import { useTheme } from "@mui/material";
import React, {
    useMemo,
    useState,
    useEffect,
    useRef,
    useCallback,
} from "react";
import type { SeatAssignment, VehicleFormData } from "../types/Route.type";
import { useLayouts } from "../hook/useLayout";
import { LayoutPreview1 } from "./preview/preview1";
import { LayoutPreview2 } from "./preview/preview2";

interface SvgSeat {
    id: string;
    svgSeatId: string;
}

export interface SvgFloor {
    id: string;
    floor: number;
    svgMarkup: string;
    seats: SvgSeat[];
}

export interface LayoutFromApi {
    id: string;
    key: string;
    name: string;
    description: string;
    seats: string;
    vehicleTypes: string;
    floors: SvgFloor[];
}

export interface LayoutConfigModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (layoutId: string, seatAssignments: SeatAssignment[]) => void;
    vehicleData: VehicleFormData;
    vehicleType: string;
}

interface SeatNames {
    [seatId: string]: string;
}

export const LayoutConfigModal: React.FC<LayoutConfigModalProps> = ({
    open,
    onClose,
    onSave,
    vehicleData,
    vehicleType,
}) => {
    const theme = useTheme();
    const { data: layouts = [], isLoading } = useLayouts();

    const [selectedLayout, setSelectedLayout] = useState<LayoutFromApi | null>(null);
    const [seatNames, setSeatNames] = useState<SeatNames>({});
    const svgContainerRef = useRef<HTMLDivElement>(null);

    // Estilos memoizados para el tema
    const styles = {
        backdrop: {
            backgroundColor: theme.palette.mode === 'dark'
                ? 'rgba(0, 0, 0, 0.7)'
                : 'rgba(0, 0, 0, 0.5)',
        },
        modal: {
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            boxShadow: theme.shadows[20],
        },
        header: {
            borderColor: theme.palette.divider,
        },
        headerIcon: {
            backgroundColor: theme.palette.primary.main + '20',
            color: theme.palette.primary.main,
        },
        footer: {
            borderColor: theme.palette.divider,
            backgroundColor: theme.palette.background.default,
        },
        layoutCard: {
            borderColor: theme.palette.divider,
            backgroundColor: theme.palette.background.default,
            hover: {
                borderColor: theme.palette.primary.main,
                boxShadow: theme.shadows[4],
            }
        },
        layoutCardPreview: {
            backgroundColor: theme.palette.mode === 'dark'
                ? 'rgba(30, 35, 42, 0.8)'
                : 'rgba(255, 255, 255, 0.9)',
        },
        tag: {
            blue: {
                backgroundColor: theme.palette.mode === 'dark'
                    ? 'rgba(30, 136, 229, 0.2)'
                    : 'rgba(235, 246, 255, 0.9)',
                color: theme.palette.mode === 'dark'
                    ? '#64b5f6'
                    : '#1565c0',
            },
            purple: {
                backgroundColor: theme.palette.mode === 'dark'
                    ? 'rgba(156, 39, 176, 0.2)'
                    : 'rgba(243, 229, 245, 0.9)',
                color: theme.palette.mode === 'dark'
                    ? '#ce93d8'
                    : '#6a1b9a',
            },
            green: {
                backgroundColor: theme.palette.mode === 'dark'
                    ? 'rgba(46, 125, 50, 0.2)'
                    : 'rgba(232, 245, 233, 0.9)',
                color: theme.palette.mode === 'dark'
                    ? '#81c784'
                    : '#2e7d32',
            }
        },
        loadingText: {
            color: theme.palette.text.secondary,
        },
        emptyState: {
            title: {
                color: theme.palette.text.primary,
            },
            description: {
                color: theme.palette.text.secondary,
            }
        },
        button: {
            primary: {
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                hover: {
                    backgroundColor: theme.palette.primary.dark,
                },
                disabled: {
                    opacity: 0.5,
                }
            },
            secondary: {
                border: `1px solid ${theme.palette.divider}`,
                color: theme.palette.text.primary,
                backgroundColor: theme.palette.background.paper,
                hover: {
                    backgroundColor: theme.palette.action.hover,
                }
            }
        },
        closeButton: {
            backgroundColor: theme.palette.action.hover,
            hover: {
                backgroundColor: theme.palette.action.selected,
            }
        }
    };

    /* =========================
       FILTROS
    ========================== */

    const filteredLayouts = useMemo(() => {
        if (!vehicleType) return layouts;
        return layouts.filter(
            (layout: LayoutFromApi) => layout.vehicleTypes === vehicleType
        );
    }, [layouts, vehicleType]);

    const compatibleLayouts = useMemo(() => {
        return filteredLayouts.filter(
            (layout: LayoutFromApi) => layout.floors.length === vehicleData.floors
        );
    }, [filteredLayouts, vehicleData.floors]);

    const layoutsToShow =
        compatibleLayouts.length > 0 ? compatibleLayouts : filteredLayouts;

    /* =========================
       CLICK EN ASIENTO
    ========================== */

    const handleSeatClick = useCallback(
        (event: Event) => {
            if (!selectedLayout) return;

            const target = event.target as Element;

            // Buscar path del asiento
            const seatPath = target.closest('path[id^="seat-"]') as Element | null;

            if (!seatPath) return;

            const seatSvgId = seatPath.getAttribute("id");
            if (!seatSvgId) return;

            let foundSeat: SvgSeat | undefined;

            for (const floor of selectedLayout.floors) {
                foundSeat = floor.seats.find((s) => s.svgSeatId === seatSvgId);
                if (foundSeat) break;
            }

            if (!foundSeat) return;

            const currentName = seatNames[foundSeat.id] || "";

            const name = prompt("Ingrese el nombre para el asiento:", currentName);

            if (name !== null) {
                setSeatNames((prev) => ({
                    ...prev,
                    [foundSeat!.id]: name,
                }));
            }
        },
        [selectedLayout, seatNames]
    );

    /* =========================
       ACTUALIZAR TEXTO SVG
    ========================== */

    useEffect(() => {
        if (!selectedLayout || !svgContainerRef.current) return;

        const svgElement = svgContainerRef.current.querySelector("svg");
        if (!svgElement) return;

        selectedLayout.floors.forEach((floor) => {
            floor.seats.forEach((seat) => {
                const seatPath = svgElement.querySelector(`#${seat.svgSeatId}`);
                if (!seatPath) return;

                const seatGroup = seatPath.closest("g");
                if (!seatGroup) return;

                const textElement = seatGroup.querySelector("text");
                if (!textElement) return;

                const tspan = textElement.querySelector("tspan");
                if (!tspan) return;

                tspan.textContent = seatNames[seat.id] || "ab";
            });
        });
    }, [seatNames, selectedLayout]);

    /* =========================
       AGREGAR LISTENERS SVG
    ========================== */

    useEffect(() => {
        if (!selectedLayout || !svgContainerRef.current) return;

        const svgElement = svgContainerRef.current.querySelector("svg");
        if (!svgElement) return;

        const seatPaths = svgElement.querySelectorAll('path[id^="seat-"]');

        seatPaths.forEach((path) => {
            path.addEventListener("click", handleSeatClick);
            (path as Element).setAttribute("style", "cursor:pointer");
        });

        return () => {
            seatPaths.forEach((path) => {
                path.removeEventListener("click", handleSeatClick);
            });
        };
    }, [selectedLayout, handleSeatClick]);

    /* =========================
       HANDLERS
    ========================== */

    const handleLayoutClick = (layout: LayoutFromApi) => {
        setSelectedLayout(layout);
        setSeatNames({});
    };

    const handleConfirm = () => {
        if (selectedLayout) {
            const seatAssignments: SeatAssignment[] = [];

            selectedLayout.floors.forEach(floor => {
                floor.seats.forEach(seat => {
                    if (seatNames[seat.id]) {
                        seatAssignments.push({
                            seatSvgId: seat.id,
                            name: seatNames[seat.id]
                        });
                    }
                });
            });

            onSave(selectedLayout.id, seatAssignments);
            onClose();
            setSelectedLayout(null);
            setSeatNames({});
        }
    };

    const handleBackdropClick = () => {
        onClose();
        setSelectedLayout(null);
        setSeatNames({});
    };

    const handleCloseModal = () => {
        onClose();
        setSelectedLayout(null);
        setSeatNames({});
    };

    if (!open) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-50 transition-opacity duration-300"
                style={styles.backdrop}
                onClick={handleBackdropClick}
            />

            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div
                    className="w-full max-w-6xl rounded-2xl flex flex-col max-h-[90vh]"
                    style={styles.modal}
                >
                    {/* Header */}
                    <div
                        className="flex items-center justify-between p-6 border-b shrink-0"
                        style={styles.header}
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="p-2 rounded-lg"
                                style={styles.headerIcon}
                            >
                                <svg
                                    className="w-6 h-6"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                    style={{ color: theme.palette.primary.main }}
                                >
                                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5H15V3H9v2H6.5c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                </svg>
                            </div>
                            <div>
                                <h2 
                                    className="text-xl font-bold"
                                    style={{ color: theme.palette.text.primary }}
                                >
                                    {selectedLayout ? `Configurar: ${selectedLayout.name}` : "Seleccionar Layout de Asientos"}
                                </h2>
                                <p style={{ color: theme.palette.text.secondary }}>
                                    {selectedLayout ? (
                                        <>Haz clic en los asientos para asignar nombres</>
                                    ) : vehicleType ? (
                                        <>Mostrando layouts para: <span className="font-semibold capitalize">{vehicleType}</span></>
                                    ) : (
                                        "Selecciona un tipo de vehículo primero para ver layouts compatibles"
                                    )}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleCloseModal}
                            className="p-2 rounded-lg transition-all"
                            style={styles.closeButton}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = styles.closeButton.hover.backgroundColor;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = styles.closeButton.backgroundColor;
                            }}
                        >
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                style={{ color: theme.palette.text.primary }}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Contenido */}
                    <div className="flex-1 overflow-auto p-6">
                        {isLoading ? (
                            <div 
                                className="text-center py-12"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Cargando layouts...
                            </div>
                        ) : layoutsToShow.length === 0 && !selectedLayout ? (
                            <div className="text-center py-12">
                                <h3 
                                    className="text-lg font-semibold mb-2"
                                    style={styles.emptyState.title}
                                >
                                    No hay layouts disponibles
                                </h3>
                                <p style={styles.emptyState.description}>
                                    No se encontraron layouts compatibles con el tipo de vehículo "{vehicleType}" y {vehicleData.floors} piso(s).
                                </p>
                            </div>
                        ) : selectedLayout ? (
                            <div
                                ref={svgContainerRef}
                                className="flex justify-center items-center min-h-[500px] w-full"
                            >
                                <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
                                    <LayoutPreview2 layout={selectedLayout} />
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {layoutsToShow.map((layout: LayoutFromApi) => (
                                    <div
                                        key={layout.id}
                                        className="border rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:scale-105"
                                        style={styles.layoutCard}
                                        onClick={() => handleLayoutClick(layout)}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = styles.layoutCard.hover.borderColor;
                                            e.currentTarget.style.boxShadow = styles.layoutCard.hover.boxShadow;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = styles.layoutCard.borderColor;
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div 
                                            className="p-4"
                                            style={styles.layoutCardPreview}
                                        >
                                            <div style={{ width: '100%', height: '150px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <LayoutPreview1 layout={layout} />
                                            </div>
                                        </div>

                                        <div
                                            className="p-4 border-t"
                                            style={{ borderColor: theme.palette.divider }}
                                        >
                                            <h3 
                                                className="font-semibold text-lg mb-1"
                                                style={{ color: theme.palette.text.primary }}
                                            >
                                                {layout.name}
                                            </h3>
                                            <p 
                                                className="text-sm mb-2"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                {layout.description}
                                            </p>

                                            <div className="flex flex-wrap gap-2 text-xs">
                                                <span 
                                                    className="px-2 py-1 rounded-full"
                                                    style={styles.tag.blue}
                                                >
                                                    {layout.seats} asientos
                                                </span>
                                                <span 
                                                    className="px-2 py-1 rounded-full"
                                                    style={styles.tag.purple}
                                                >
                                                    {layout.floors.length} piso{layout.floors.length !== 1 ? 's' : ''}
                                                </span>
                                                <span 
                                                    className="px-2 py-1 rounded-full capitalize"
                                                    style={styles.tag.green}
                                                >
                                                    {layout.vehicleTypes}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div
                        className="border-t p-4 shrink-0"
                        style={styles.footer}
                    >
                        <div className="flex justify-end gap-3">
                            {selectedLayout && (
                                <button
                                    onClick={handleConfirm}
                                    className="px-6 py-2 rounded-lg font-medium transition-colors"
                                    style={styles.button.primary}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = styles.button.primary.hover.backgroundColor;
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = styles.button.primary.backgroundColor;
                                    }}
                                >
                                    Confirmar
                                </button>
                            )}
                            <button
                                onClick={handleCloseModal}
                                className="px-6 py-2 rounded-lg font-medium transition-colors"
                                style={styles.button.secondary}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = styles.button.secondary.hover.backgroundColor;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = styles.button.secondary.backgroundColor;
                                }}
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};