// LayoutConfigModal.tsx - Versión Adaptativa
import { Info, Save, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { LayoutConfigInputs } from "../components/LayoutConfigInputs";
import { LayoutTips } from "../components/LayoutTips";
import { LayoutVehicleInfo } from "../components/LayoutVehicleInfo";
import type { LegacyVehicleFormData } from "../types/LegacyVehicle.type";
import type {
    VehicleLayout,
    VehicleSeat,
} from "../types/Route.type";
import { FloorLayout } from "./render/FloorLayout";

import { getLayoutConfig, } from "../types/VehicleLayouts.type";
import { CompactVehicleLayout } from "../components/CompactVehicleLayout";

interface LayoutConfigModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (layoutData: VehicleLayout & { seats: VehicleSeat[] }) => void;
    vehicleData: LegacyVehicleFormData;
}

export const LayoutConfigModal: React.FC<LayoutConfigModalProps> = ({
    open,
    onClose,
    onSave,
    vehicleData,
}) => {
    const [floorsData, setFloorsData] = useState<Record<number, VehicleLayout>>({});
    const [activeFloor, setActiveFloor] = useState(1);
    const [seatLabels, setSeatLabels] = useState<Record<string, Record<string, string>>>({});

    // Obtener configuración del tipo de vehículo
    const layoutConfig = useMemo(() => {
        return getLayoutConfig(vehicleData.vehicleType || 'bus');
    }, [vehicleData.vehicleType]);

    const getSeatsPerFloor = (floor: number): number => {
        return vehicleData.seatsDistribution[floor - 1]?.seats || 0;
    };

    useEffect(() => {
        if (!open) return;

        const initialFloors: Record<number, VehicleLayout> = {};

        // Usar configuración predefinida según el tipo de vehículo
        for (let i = 1; i <= vehicleData.floors; i++) {
            initialFloors[i] = {
                rows: layoutConfig.defaultRows,
                columns: layoutConfig.defaultColumns,
                floor: i,
                layoutType: layoutConfig.type,
                specialSeats: [],
                showRearSeats: layoutConfig.showRearSeats,
            };
        }

        setFloorsData(initialFloors);
        setActiveFloor(1);

        console.log(`🚗 Configurando layout para: ${layoutConfig.name}`);
        console.log(`📐 Layout style: ${layoutConfig.layoutStyle}`);
        console.log(`🎯 Configuración:`, layoutConfig);
    }, [open, vehicleData.floors, layoutConfig]);

    const activeFloorData = floorsData[activeFloor] || {
        rows: layoutConfig.defaultRows,
        columns: layoutConfig.defaultColumns,
        floor: activeFloor,
        layoutType: layoutConfig.type,
        specialSeats: [],
        showRearSeats: layoutConfig.showRearSeats,
    };

    const handleChange =
        (field: "rows" | "showRearSeats" | "columnsLeft" | "columnsRight") =>
            (event: any) => {
                let value: number | boolean = event.target.value;

                if (field === "rows") {
                    value = Math.max(1, Number(value));
                } else if (field === "columnsLeft") {
                    value = Math.max(1, Math.min(5, Number(value)));
                    setFloorsData((prev) => ({
                        ...prev,
                        [activeFloor]: {
                            ...prev[activeFloor],
                            columns: { ...prev[activeFloor].columns, left: value as number },
                        },
                    }));
                    return;
                } else if (field === "columnsRight") {
                    value = Math.max(1, Math.min(5, Number(value)));
                    setFloorsData((prev) => ({
                        ...prev,
                        [activeFloor]: {
                            ...prev[activeFloor],
                            columns: { ...prev[activeFloor].columns, right: value as number },
                        },
                    }));
                    return;
                } else if (field === "showRearSeats") {
                    value = event.target.checked;
                }

                setFloorsData((prev) => ({
                    ...prev,
                    [activeFloor]: {
                        ...prev[activeFloor],
                        [field]: value,
                    },
                }));
            };

    const handleSeatLabelChange = (floor: number, seatId: string, label: string) => {
        setSeatLabels((prev) => ({
            ...prev,
            [floor]: {
                ...prev[floor],
                [seatId]: label,
            },
        }));
    };

    const toggleSpecialSeat = (row: number, col: number, floor: number) => {
        const seatId = `${floor}-${row}-${col}`;
        setFloorsData((prev) => {
            const floorData = prev[floor];
            const exists = floorData.specialSeats.includes(seatId);

            return {
                ...prev,
                [floor]: {
                    ...floorData,
                    specialSeats: exists
                        ? floorData.specialSeats.filter((s) => s !== seatId)
                        : [...floorData.specialSeats, seatId],
                },
            };
        });
    };

    const generateSeatsArray = (): VehicleSeat[] => {
        const seats: VehicleSeat[] = [];
        let positionIndex = 0;

        Object.entries(floorsData).forEach(([floorKey, floorConfig]) => {
            const floorNum = Number(floorKey);
            const floorLabels = seatLabels[floorNum] || {};
            const seatsPerFloor = getSeatsPerFloor(floorNum);

            if (seatsPerFloor === 0) return;

            let floorSeatsCount = 0;

            // Asiento del conductor
            if (floorSeatsCount < seatsPerFloor) {
                const driverSeatId = `${floorNum}-driver`;
                seats.push({
                    id: driverSeatId,
                    seatCode: driverSeatId,
                    name: floorLabels[driverSeatId] || `Conductor ${floorNum}`,
                    position: "driver",
                    column: 0,
                    row: 0,
                    status: "active",
                    floor: floorNum,
                    isSpecial: floorConfig.specialSeats.includes(driverSeatId),
                    positionIndex: positionIndex++,
                    meta: undefined,
                });
                floorSeatsCount++;
            }

            // Asientos regulares
            for (let row = 1; row <= floorConfig.rows && floorSeatsCount < seatsPerFloor; row++) {
                for (let col = 1; col <= floorConfig.columns.left && floorSeatsCount < seatsPerFloor; col++) {
                    const leftSeatId = `${floorNum}-${row}-L-${col}`;
                    seats.push({
                        id: leftSeatId,
                        seatCode: `${floorNum}L${row}${col}`,
                        name: floorLabels[leftSeatId] || `L${row}${col}`,
                        position: "left",
                        column: col,
                        row,
                        status: "active",
                        floor: floorNum,
                        isSpecial: floorConfig.specialSeats.includes(leftSeatId),
                        positionIndex: positionIndex++,
                        meta: undefined,
                    });
                    floorSeatsCount++;
                }

                for (let col = 1; col <= floorConfig.columns.right && floorSeatsCount < seatsPerFloor; col++) {
                    const rightSeatId = `${floorNum}-${row}-R-${col}`;
                    seats.push({
                        id: rightSeatId,
                        seatCode: `${floorNum}R${row}${col}`,
                        name: floorLabels[rightSeatId] || `R${row}${col}`,
                        position: "right",
                        column: col,
                        row,
                        status: "active",
                        floor: floorNum,
                        isSpecial: floorConfig.specialSeats.includes(rightSeatId),
                        positionIndex: positionIndex++,
                        meta: undefined,
                    });
                    floorSeatsCount++;
                }
            }

            // Asientos traseros
            if (floorConfig.showRearSeats && floorSeatsCount < seatsPerFloor) {
                for (let i = 1; i <= 2 && floorSeatsCount < seatsPerFloor; i++) {
                    const rearSeatId = `${floorNum}-rear-${i}`;
                    seats.push({
                        id: rearSeatId,
                        seatCode: `${floorNum}TR${i}`,
                        name: floorLabels[rearSeatId] || `TR${i}`,
                        position: "rear",
                        column: i,
                        row: floorConfig.rows + 1,
                        status: "active",
                        floor: floorNum,
                        isSpecial: floorConfig.specialSeats.includes(rearSeatId),
                        positionIndex: positionIndex++,
                        meta: undefined,
                    });
                    floorSeatsCount++;
                }
            }
        });

        return seats;
    };

    const handleSave = () => {
        const seatsArray = generateSeatsArray();
        const finalLayoutData: VehicleLayout & { seats: VehicleSeat[] } = {
            ...activeFloorData,
            seats: seatsArray,
        };
        onSave(finalLayoutData);
        onClose();
    };

    const renderFloorLayout = useMemo(() => {
        const floorConfig = activeFloorData;
        const floorIndex = activeFloor;
        const seatsPerFloor = getSeatsPerFloor(floorIndex);

        // Mantener la misma selección entre diseño compacto y diseño de bus.
        const isCompactLayout = layoutConfig.layoutStyle !== "bus";

        return (
            <div key={`floor-${floorIndex}`} className="mb-4 overflow-hidden">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                        Piso {floorIndex} - {seatsPerFloor} Asientos
                    </h3>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                        {layoutConfig.name}
                    </span>
                </div>

                {isCompactLayout ? (
                    <div className="flex min-h-[250px] items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-100 p-8">
                        <CompactVehicleLayout
                            floor={floorIndex}
                            rows={floorConfig.rows}
                            columnsLeft={floorConfig.columns.left}
                            columnsRight={floorConfig.columns.right}
                            specialSeats={floorConfig.specialSeats}
                            toggleSpecialSeat={toggleSpecialSeat}
                            seatsTotal={seatsPerFloor}
                            seatsRenderedSoFar={0}
                            onSeatLabelChange={handleSeatLabelChange}
                            seatLabels={seatLabels[floorIndex] || {}}
                            vehicleType={layoutConfig.layoutStyle === "compact" ? "car" : "van"}
                        />
                    </div>
                ) : (
                    <div className="relative flex min-h-[200px] max-h-[400px] flex-row items-center rounded-xl border-2 border-slate-300 bg-slate-100 p-2">
                        <div className="mr-2 flex h-1/2 w-[30px] shrink-0 flex-col items-center justify-center rounded bg-blue-600 text-white [writing-mode:vertical-rl]">
                            <span className="rotate-180 select-none text-sm font-bold pointer-events-none">DELANTERA</span>
                        </div>
                        <div className="flex flex-1 origin-center rotate-[270deg] flex-col items-center">
                            <FloorLayout
                                floor={floorIndex}
                                rows={floorConfig.rows}
                                columnsLeft={floorConfig.columns.left}
                                columnsRight={floorConfig.columns.right}
                                specialSeats={floorConfig.specialSeats}
                                toggleSpecialSeat={toggleSpecialSeat}
                                seatsTotal={seatsPerFloor}
                                seatsRenderedSoFar={0}
                                showRearSeats={floorConfig.showRearSeats}
                                onSeatLabelChange={handleSeatLabelChange}
                                seatLabels={seatLabels[floorIndex] || {}}
                            />
                        </div>
                        <div className="ml-2 flex h-1/2 w-[30px] shrink-0 flex-col items-center justify-center rounded bg-red-600 text-white [writing-mode:vertical-rl]">
                            <span className="pointer-events-none select-none text-sm font-bold">TRASERA</span>
                        </div>
                    </div>
                )}
            </div>
        );
    }, [activeFloor, activeFloorData, seatLabels, vehicleData.seatsDistribution, layoutConfig]);

    useEffect(() => {
        if (!open) return;
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="layout-bus-title"
                className="my-auto flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
                    <h2 id="layout-bus-title" className="text-lg font-semibold text-slate-900">
                        Configuración de Distribución de Asientos
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar distribución de asientos"
                        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </header>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
                    <div role="status" className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
                        <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>{layoutConfig.description}</span>
                    </div>

                    <LayoutVehicleInfo vehicleData={vehicleData} />
                    <LayoutConfigInputs
                        layoutData={activeFloorData}
                        vehicleData={vehicleData}
                        handleChange={handleChange}
                    />
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-lg font-semibold text-slate-900">
                            Vista Previa - {layoutConfig.name} - Piso {activeFloor}
                        </h3>
                        <div className="flex min-h-[300px] flex-col overflow-auto rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                            {renderFloorLayout}
                        </div>

                        {vehicleData.floors > 1 && (
                            <div className="mt-4 flex justify-between gap-3">
                                <button
                                    type="button"
                                    disabled={activeFloor === 1}
                                    onClick={() => setActiveFloor(activeFloor - 1)}
                                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Piso Anterior
                                </button>
                                <button
                                    type="button"
                                    disabled={activeFloor === vehicleData.floors}
                                    onClick={() => setActiveFloor(activeFloor + 1)}
                                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Siguiente Piso
                                </button>
                            </div>
                        )}

                        <LayoutTips vehicleData={vehicleData} layoutData={activeFloorData} />
                    </div>
                </div>

                <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Save className="h-4 w-4" aria-hidden="true" />
                        Guardar Distribución
                    </button>
                </footer>
            </section>
        </div>
    );
};
