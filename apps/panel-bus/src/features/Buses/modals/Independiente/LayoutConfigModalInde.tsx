// LayoutConfigModalInde.tsx
import { Info, Save, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { LayoutTips } from "../../components/LayoutTips";
import { LayoutVehicleInfo } from "../../components/LayoutVehicleInfo";

import type { LegacyVehicleFormData } from "../../types/LegacyVehicle.type";
import type {
    VehicleLayout,
    VehicleSeat,
} from "../../types/Route.type";

import { getLayoutConfig } from "../../types/VehicleLayouts.typeInde";
import { CompactVehicleLayoutInde } from "./CompactVehicleLayoutInde";
import { generateAutoLayoutSeats } from "./Layouts/AutoLayout";
import { generateStationWagonLayoutSeats } from "./Layouts/StationWagonLayout";
import { generateSuvLayoutSeats } from "./Layouts/SuvLayout";
import { generateMinivanLayoutSeats } from "./Layouts/MinivanLayout";
import { generateVanLayoutSeats } from "./Layouts/VanLayout";
import { generateCamionetaLayoutSeats } from "./Layouts/CamionetaLayout";
import { generateMicrobusLayoutSeats } from "./Layouts/MicrobusLayout";

interface LayoutConfigModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (layoutData: VehicleLayout & { seats: VehicleSeat[] }) => void;
    vehicleData: LegacyVehicleFormData;
}

export const LayoutConfigModalInde: React.FC<LayoutConfigModalProps> = ({
    open,
    onClose,
    onSave,
    vehicleData,
}) => {
    const [layoutData, setLayoutData] = useState<VehicleLayout>({
        rows: 2,
        columns: { left: 1, right: 1 },
        floor: 1,
        layoutType: "auto",
        specialSeats: [],
        showRearSeats: false,
    });

    // 👇 Ahora los asientos van por separado
    const [seats, setSeats] = useState<VehicleSeat[]>([]);
    void seats
    const [seatLabels, setSeatLabels] = useState<Record<string, string>>({});

    const layoutConfig = useMemo(() => {
        return getLayoutConfig(vehicleData.vehicleType || "auto");
    }, [vehicleData.vehicleType]);

    const totalSeats = vehicleData.seatsDistribution[0]?.seats || 0;

    useEffect(() => {
        if (!open) return;

        // Reset layout y asientos
        setLayoutData({
            rows: layoutConfig.defaultRows,
            columns: layoutConfig.defaultColumns,
            floor: 1,
            layoutType: layoutConfig.type,
            specialSeats: [],
            showRearSeats: layoutConfig.showRearSeats,
        });

        setSeatLabels({});
        setSeats([]);
    }, [open, layoutConfig]);

    const handleSeatLabelChange = (
        floor: number,
        seatId: string,
        label: string
    ) => {
        setSeatLabels((prev) => ({
            ...prev,
            [seatId]: label,
        }));
        void floor
    };

    const toggleSpecialSeat = (row: number, col: number, floor: number) => {
        const seatId = `${floor}-${row}-${col}`;
        setLayoutData((prev) => {
            const exists = prev.specialSeats.includes(seatId);
            return {
                ...prev,
                specialSeats: exists
                    ? prev.specialSeats.filter((s) => s !== seatId)
                    : [...prev.specialSeats, seatId],
            };
        });
    };

    const handleSave = () => {
        let generatedSeats: VehicleSeat[] = [];

        switch (layoutData.layoutType) {
            case "auto":
                // Importa esta función de AutoLayout
                generatedSeats = generateAutoLayoutSeats(
                    seatLabels,
                    layoutData.specialSeats
                );
                console.log("data de asientos", generatedSeats);
                break;
            case "station-wagon":
                generatedSeats = generateStationWagonLayoutSeats(
                    seatLabels,
                    layoutData.specialSeats
                );
                break;
            case "suv":
                generatedSeats = generateSuvLayoutSeats(
                    seatLabels,
                    layoutData.specialSeats
                );
                break;
            case "minivan":
                generatedSeats = generateMinivanLayoutSeats(
                    seatLabels,
                    layoutData.specialSeats
                );
                break;
            case "van":
                generatedSeats = generateVanLayoutSeats(seatLabels, layoutData.specialSeats);
                break;
            case "camioneta":
                generatedSeats = generateCamionetaLayoutSeats(seatLabels, layoutData.specialSeats);
                break;
            case "microbus":
                generatedSeats = generateMicrobusLayoutSeats(seatLabels, layoutData.specialSeats);
                break;

            default:
                generatedSeats = [];
        }

        if (generatedSeats.length === 0) {
            alert(
                "⚠️ El layout no generó ningún asiento. Verifica la configuración."
            );
            return;
        }

        const finalLayoutData: VehicleLayout & { seats: VehicleSeat[] } = {
            ...layoutData,
            seats: generatedSeats,
        };

        onSave(finalLayoutData);
        onClose();
    };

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
                aria-labelledby="layout-independiente-title"
                className="my-auto flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
                    <h2 id="layout-independiente-title" className="text-lg font-semibold text-slate-900">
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

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-semibold text-slate-900">
                                Vista Previa - {layoutConfig.name}
                            </h3>
                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                                {totalSeats} Asientos
                            </span>
                        </div>

                        <div className="flex min-h-[300px] flex-col overflow-auto rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                            <div className="flex min-h-[250px] items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-100 p-6">
                                <CompactVehicleLayoutInde
                                    floor={1}
                                    rows={layoutData.rows}
                                    columnsLeft={layoutData.columns.left}
                                    columnsRight={layoutData.columns.right}
                                    specialSeats={layoutData.specialSeats}
                                    toggleSpecialSeat={toggleSpecialSeat}
                                    seatsTotal={totalSeats}
                                    seatsRenderedSoFar={0}
                                    onSeatLabelChange={handleSeatLabelChange}
                                    seatLabels={seatLabels}
                                    vehicleType={layoutConfig.type}
                                />
                            </div>
                        </div>

                        <LayoutTips vehicleData={vehicleData} layoutData={layoutData} />
                    </div>
                </div>

                <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                        <Save className="h-4 w-4" aria-hidden="true" />
                        Guardar Distribución
                    </button>
                </footer>
            </section>
        </div>
    );
};
