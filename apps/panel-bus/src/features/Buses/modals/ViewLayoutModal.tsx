import { useTheme } from "@mui/material";
import { RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLayoutById } from "../hook/useLayout";
import type { Bus } from "../types/Bus.type";

interface ViewLayoutModalProps {
    open: boolean;
    onClose: () => void;
    selectedBus: Bus | null;
}

export const ViewLayoutModal: React.FC<ViewLayoutModalProps> = ({
    open,
    onClose,
    selectedBus,
}) => {
    const theme = useTheme();
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const svgWrapperRef = useRef<HTMLDivElement>(null);

    const { data: layout, isLoading } = useLayoutById(
        selectedBus?.id ?? ""
    );

    const handleClose = () => {
        onClose();
        // Resetear zoom y posición al cerrar
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    // Escalar SVG
    const getScaledSvg = (svgMarkup: string) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgMarkup, "image/svg+xml");
        const svg = doc.documentElement;

        const originalWidth = svg.getAttribute("width");
        const originalHeight = svg.getAttribute("height");

        svg.removeAttribute("width");
        svg.removeAttribute("height");

        if (!svg.hasAttribute("viewBox")) {
            svg.setAttribute(
                "viewBox",
                `0 0 ${originalWidth || 300} ${originalHeight || 300}`
            );
        }

        svg.setAttribute(
            "style",
            "width:100%; height:auto; display:block;"
        );

        return svg.outerHTML;
    };

    // Mapa SeatBus por Seat.id
    const seatBusMap = useMemo(() => {
        if (!layout) return new Map<string, string>();
        const map = new Map<string, string>();
        layout.seats.forEach((seatBus) => {
            map.set(seatBus.svgSeatId, seatBus.name);
        });
        return map;
    }, [layout]);

    useEffect(() => {
        if (!layout || !containerRef.current) return;

        const svgElement = containerRef.current.querySelector("svg");
        if (!svgElement) return;

        const floor = layout.svgLayout.floors[0];

        floor.seats.forEach((seat) => {
            const seatBusName = seatBusMap.get(seat.id);
            if (!seatBusName) return;

            const seatNumber = seat.svgSeatId.split("-").pop();
            const textNode = svgElement.querySelector(
                `#text-${seatNumber} tspan`
            );

            if (textNode) {
                textNode.textContent = seatBusName;
            }
        });
    }, [layout, seatBusMap]);

    // Zoom con rueda del mouse
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setScale(prev => Math.min(Math.max(prev + delta, 0.3), 5));
    };

    // Zoom In
    const handleZoomIn = () => {
        setScale(prev => Math.min(prev + 0.2, 5));
    };

    // Zoom Out
    const handleZoomOut = () => {
        setScale(prev => Math.max(prev - 0.2, 0.3));
    };

    // Reset Zoom
    const handleResetZoom = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    // Mouse Down para arrastrar
    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale > 1) {
            setIsDragging(true);
            setDragStart({ x: e.clientX, y: e.clientY });
            setStartPosition({ ...position });
            if (svgWrapperRef.current) {
                svgWrapperRef.current.style.cursor = 'grabbing';
            }
        }
    };

    // Mouse Move para arrastrar
    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            const dx = e.clientX - dragStart.x;
            const dy = e.clientY - dragStart.y;
            setPosition({
                x: startPosition.x + dx,
                y: startPosition.y + dy
            });
        }
    };

    // Mouse Up para detener arrastre
    const handleMouseUp = () => {
        setIsDragging(false);
        if (svgWrapperRef.current) {
            svgWrapperRef.current.style.cursor = scale > 1 ? 'grab' : 'default';
        }
    };

    // Mouse Leave para detener arrastre
    const handleMouseLeave = () => {
        if (isDragging) {
            setIsDragging(false);
            if (svgWrapperRef.current) {
                svgWrapperRef.current.style.cursor = scale > 1 ? 'grab' : 'default';
            }
        }
    };

    if (!open) return null;

    const firstFloor = layout?.svgLayout.floors[0];

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
                overflowY: 'auto',
            }}
            onClick={handleClose}
        >
            <div
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    borderRadius: '12px',
                    width: '100%',
                    maxWidth: '95vw',
                    height: '95vh',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: theme.shadows[10],
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '1rem 1.5rem',
                        borderBottom: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <div>
                        <h2
                            style={{
                                fontSize: '1.25rem',
                                fontWeight: 700,
                                color: theme.palette.text.primary,
                                margin: 0,
                            }}
                        >
                            Layout del Vehículo - {selectedBus?.plate}
                        </h2>
                        <p
                            style={{
                                fontSize: '0.75rem',
                                marginTop: '0.25rem',
                                color: theme.palette.text.secondary,
                            }}
                        >
                            {scale > 1 ? '🖱️ Arrastra para mover · Rueda para zoom' : '🔄 Usa la rueda para hacer zoom'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {/* Controles de zoom */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                padding: '0.25rem',
                                borderRadius: '8px',
                                backgroundColor: theme.palette.action.hover,
                            }}
                        >
                            <button
                                onClick={handleZoomOut}
                                style={{
                                    padding: '0.4rem 0.5rem',
                                    borderRadius: '6px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    backgroundColor: 'transparent',
                                    color: theme.palette.text.primary,
                                    transition: 'background-color 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = theme.palette.action.selected;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                <ZoomOut size={18} />
                            </button>
                            <span
                                style={{
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    minWidth: '45px',
                                    textAlign: 'center',
                                    color: theme.palette.text.primary,
                                }}
                            >
                                {Math.round(scale * 100)}%
                            </span>
                            <button
                                onClick={handleZoomIn}
                                style={{
                                    padding: '0.4rem 0.5rem',
                                    borderRadius: '6px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    backgroundColor: 'transparent',
                                    color: theme.palette.text.primary,
                                    transition: 'background-color 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = theme.palette.action.selected;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                <ZoomIn size={18} />
                            </button>
                            <button
                                onClick={handleResetZoom}
                                style={{
                                    padding: '0.4rem 0.5rem',
                                    borderRadius: '6px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    backgroundColor: 'transparent',
                                    color: theme.palette.text.primary,
                                    transition: 'background-color 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = theme.palette.action.selected;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                <RotateCw size={18} />
                            </button>
                        </div>

                        <button
                            onClick={handleClose}
                            style={{
                                padding: '0.5rem',
                                borderRadius: '8px',
                                border: 'none',
                                cursor: 'pointer',
                                backgroundColor: theme.palette.action.hover,
                                color: theme.palette.text.primary,
                                fontSize: '1.25rem',
                                transition: 'background-color 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = theme.palette.action.selected;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                            }}
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Contenido con zoom */}
                <div
                    style={{
                        flex: 1,
                        overflow: 'hidden',
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        cursor: scale > 1 ? 'grab' : 'default',
                    }}
                    onWheel={handleWheel}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseLeave}
                >
                    {isLoading && (
                        <div
                            style={{
                                color: theme.palette.text.secondary,
                                fontSize: '1rem',
                            }}
                        >
                            Cargando layout...
                        </div>
                    )}

                    {!isLoading && firstFloor && (
                        <div
                            ref={svgWrapperRef}
                            style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
                                transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                                transformOrigin: 'center center',
                            }}
                        >
                            <div
                                ref={containerRef}
                                style={{
                                    width: '100%',
                                    maxWidth: '800px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                                dangerouslySetInnerHTML={{
                                    __html: getScaledSvg(firstFloor.svgMarkup),
                                }}
                            />
                        </div>
                    )}

                    {!isLoading && !firstFloor && (
                        <div
                            style={{
                                color: theme.palette.text.secondary,
                                fontSize: '1rem',
                            }}
                        >
                            No hay layout disponible para este vehículo
                        </div>
                    )}

                    {/* Indicador de zoom cuando está ampliado */}
                    {scale > 1 && (
                        <div
                            style={{
                                position: 'absolute',
                                bottom: '1rem',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '4px',
                                backgroundColor: 'rgba(0,0,0,0.7)',
                                color: '#fff',
                                fontSize: '0.75rem',
                                pointerEvents: 'none',
                            }}
                        >
                            🖱️ Arrastra para mover
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '0.75rem',
                        padding: '1rem 1.5rem',
                        borderTop: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <button
                        onClick={handleClose}
                        style={{
                            padding: '0.5rem 1.5rem',
                            borderRadius: '8px',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            border: `1px solid ${theme.palette.divider}`,
                            cursor: 'pointer',
                            backgroundColor: theme.palette.background.default,
                            color: theme.palette.text.primary,
                            transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = theme.palette.background.default;
                        }}
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};