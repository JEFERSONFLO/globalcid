import { Box } from "@mui/material";
import { memo, useCallback } from "react";
import { AutoLayout } from "./Layouts/AutoLayout";
import { CamionetaLayout } from "./Layouts/CamionetaLayout";
import { DefaultLayout } from "./Layouts/DefaultLayout";
import { MinivanLayout } from "./Layouts/MinivanLayout";
import { StationWagonLayout } from "./Layouts/StationWagonLayout";
import { SuvLayout } from "./Layouts/SuvLayout";
import { VanLayout } from "./Layouts/VanLayout";
import { MicrobusLayout } from "./Layouts/MicrobusLayout";

interface CompactVehicleLayoutProps {
    floor: number;
    rows: number;
    columnsLeft: number;
    columnsRight: number;
    specialSeats: string[];
    toggleSpecialSeat: (row: number, col: number, floor: number) => void;
    seatsTotal: number;
    seatsRenderedSoFar: number;
    onSeatLabelChange?: (floor: number, seatId: string, label: string) => void;
    seatLabels?: Record<string, string>;
    vehicleType: string;
}

/**
 * Layout compacto que delega a componentes específicos por tipo de vehículo
 */
export const CompactVehicleLayoutInde = memo(
    ({
        floor,
        rows,
        columnsLeft,
        columnsRight,
        specialSeats,
        toggleSpecialSeat,
        seatsTotal,
        seatsRenderedSoFar,
        onSeatLabelChange,
        seatLabels = {},
        vehicleType,
    }: CompactVehicleLayoutProps) => {
        const handleLabelChange = useCallback(
            (seatId: string, label: string) => {
                onSeatLabelChange?.(floor, seatId, label);
            },
            [floor, onSeatLabelChange]
        );

        const getAllLabels = useCallback((): string[] => {
            return Object.values(seatLabels).filter((label) => label.trim() !== "");
        }, [seatLabels]);

        const isLabelUnique = useCallback(
            (label: string, excludeSeatId?: string): boolean => {
                if (!label.trim()) return true;
                return !Object.entries(seatLabels).some(([seatId, existingLabel]) => {
                    if (excludeSeatId && seatId === excludeSeatId) return false;
                    return existingLabel.toLowerCase() === label.toLowerCase();
                });
            },
            [seatLabels]
        );

        const commonLayoutProps = {
            floor,
            rows,
            columnsLeft,
            columnsRight,
            specialSeats,
            toggleSpecialSeat,
            seatsTotal,
            seatsRenderedSoFar,
            seatLabels,
            handleLabelChange,
            getAllLabels,
            isLabelUnique,
        };

        const renderVehicleSpecificLayout = () => {
            switch (vehicleType) {
                case "auto":
                    return <AutoLayout {...commonLayoutProps} />;
                case "station-wagon":
                    return <StationWagonLayout {...commonLayoutProps} />;
                case "suv":
                    return <SuvLayout {...commonLayoutProps} />;
                case "minivan":
                    return <MinivanLayout {...commonLayoutProps} />;
                case "van":
                    return <VanLayout {...commonLayoutProps} />;
                case "camioneta":
                    return <CamionetaLayout {...commonLayoutProps} />;
                case "microbus":
                    return <MicrobusLayout {...commonLayoutProps} />;
                default:
                    return <DefaultLayout {...commonLayoutProps} />;
            }
        };

        return (
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2,
                    py: 2,
                    transform: "rotate(270deg)",
                }}
            >
                {renderVehicleSpecificLayout()}
            </Box>
        );
    }
);

CompactVehicleLayoutInde.displayName = "CompactVehicleLayout";
