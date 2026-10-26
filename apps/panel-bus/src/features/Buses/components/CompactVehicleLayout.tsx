// components/CompactVehicleLayout.tsx
import { Box } from "@mui/material";
import { memo, useCallback, type JSX } from "react";
import { Seat } from "../modals/render/Seat";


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
    vehicleType: 'van' | 'car' | 'compact';
}

/**
 * Layout compacto para vehículos pequeños (autos, vans, microbuses)
 * Sin pasillo central, distribución más compacta
 */
export const CompactVehicleLayout = memo(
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

        const handleLabelChange = useCallback((seatId: string, label: string) => {
            onSeatLabelChange?.(floor, seatId, label);
        }, [floor, onSeatLabelChange]);

        const getAllLabels = useCallback((): string[] => {
            return Object.values(seatLabels).filter((label) => label.trim() !== "");
        }, [seatLabels]);

        const isLabelUnique = useCallback((label: string, excludeSeatId?: string): boolean => {
            if (!label.trim()) return true;
            return !Object.entries(seatLabels).some(([seatId, existingLabel]) => {
                if (excludeSeatId && seatId === excludeSeatId) return false;
                return existingLabel.toLowerCase() === label.toLowerCase();
            });
        }, [seatLabels]);

        let seatsCount = seatsRenderedSoFar;
        const totalColumns = columnsLeft + columnsRight;
        const isCarLayout = vehicleType === 'car';

        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                }}
            >
                {/* Asiento del conductor */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: isCarLayout ? "flex-start" : "center",
                        width: '100%',
                        pl: isCarLayout ? 2 : 0,
                    }}
                >
                    <Seat
                        key={`${floor}-driver`}
                        seatId={`${floor}-driver`}
                        isSpecial={specialSeats.includes(`${floor}-driver`)}
                        onToggle={() => toggleSpecialSeat(0, 0, floor)}
                        isDriver={true}
                        seatLabel={seatLabels[`${floor}-driver`] || ""}
                        onLabelChange={handleLabelChange}
                        existingLabels={getAllLabels()}
                        isLabelUnique={isLabelUnique}
                    />

                    {/* Para autos, mostrar copiloto en la primera fila */}
                    {isCarLayout && seatsCount < seatsTotal && (
                        <>
                            <Box sx={{ width: 40 }} /> {/* Espacio entre conductor y copiloto */}
                            {(() => {
                                seatsCount++;
                                const seatId = `${floor}-1-R-1`;
                                return (
                                    <Seat
                                        key={seatId}
                                        seatId={seatId}
                                        isSpecial={specialSeats.includes(seatId)}
                                        onToggle={() => toggleSpecialSeat(1, 1, floor)}
                                        seatLabel={seatLabels[seatId] || ""}
                                        onLabelChange={handleLabelChange}
                                        existingLabels={getAllLabels()}
                                        isLabelUnique={isLabelUnique}
                                    />
                                );
                            })()}
                        </>
                    )}
                </Box>

                {/* Filas de asientos - layout compacto sin pasillo */}
                {Array.from({ length: rows }).map((_, r) => {
                    // Para autos, saltamos la primera fila porque ya se renderizó con el conductor
                    if (isCarLayout && r === 0) return null;

                    const seatsInRow: JSX.Element[] = [];

                    // Renderizar todos los asientos de la fila juntos (sin pasillo)
                    for (let col = 0; col < totalColumns && seatsCount < seatsTotal; col++) {
                        seatsCount++;
                        const position = col < columnsLeft ? 'L' : 'R';
                        const colNum = col < columnsLeft ? col + 1 : col - columnsLeft + 1;
                        const seatId = `${floor}-${r + 1}-${position}-${colNum}`;

                        seatsInRow.push(
                            <Seat
                                key={seatId}
                                seatId={seatId}
                                isSpecial={specialSeats.includes(seatId)}
                                onToggle={() => toggleSpecialSeat(r + 1, colNum, floor)}
                                seatLabel={seatLabels[seatId] || ""}
                                onLabelChange={handleLabelChange}
                                existingLabels={getAllLabels()}
                                isLabelUnique={isLabelUnique}
                            />
                        );
                    }

                    if (seatsInRow.length === 0) return null;

                    return (
                        <Box
                            key={`row-${r}`}
                            sx={{
                                display: "flex",
                                flexDirection: "row",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: 0.5,
                                width: '100%',
                            }}
                        >
                            {seatsInRow}
                        </Box>
                    );
                })}
            </Box>
        );
    }
);

CompactVehicleLayout.displayName = "CompactVehicleLayout";