import { Box } from "@mui/material";
import { memo, useCallback } from "react";
import { SeatInde } from "./SeatInde";


interface FloorLayoutProps {
    floor: number;
    rows: number;
    columnsLeft: number;
    columnsRight: number;
    specialSeats: string[];
    toggleSpecialSeat: (row: number, col: number, floor: number) => void;
    seatsTotal: number;
    seatsRenderedSoFar: number;
    showRearSeats: boolean;
    onSeatLabelChange?: (floor: number, seatId: string, label: string) => void;
    seatLabels?: Record<string, string>;
}

export const FloorLayoutInde = memo(
    ({
        floor,
        rows,
        columnsLeft,
        columnsRight,
        specialSeats,
        toggleSpecialSeat,
        seatsTotal,
        seatsRenderedSoFar,
        showRearSeats,
        onSeatLabelChange,
        seatLabels = {},
    }: FloorLayoutProps) => {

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
        const showDriverSeat = true;

        return (
            <Box>
                {showDriverSeat && (
                    <Box sx={{ display: "flex", justifyContent: "start", mb: 2 }}>
                        <Box
                            sx={{
                                position: "relative",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                            }}
                        >
                            <SeatInde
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
                        </Box>
                    </Box>
                )}

                {Array.from({ length: rows }).map((_, r) => (
                    <Box
                        key={`row-${r}`}
                        sx={{
                            display: "flex",
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 0.5,
                        }}
                    >
                        {/* Columna izquierda */}
                        <Box sx={{ display: "flex", flexDirection: "row" }}>
                            {Array.from({ length: columnsLeft }).map((_, c) => {
                                if (seatsCount >= seatsTotal) return null;
                                seatsCount++;
                                const seatId = `${floor}-${r + 1}-L-${c + 1}`;
                                return (
                                    <SeatInde
                                        key={seatId}
                                        seatId={seatId}
                                        isSpecial={specialSeats.includes(seatId)}
                                        onToggle={() => toggleSpecialSeat(r + 1, c + 1, floor)}
                                        seatLabel={seatLabels[seatId] || ""}
                                        onLabelChange={handleLabelChange}
                                        existingLabels={getAllLabels()}
                                        isLabelUnique={isLabelUnique}
                                    />
                                );
                            })}
                        </Box>

                        {/* Pasillo */}
                        <Box sx={{ width: 20, mx: 2 }}></Box>

                        {/* Columna derecha */}
                        <Box sx={{ display: "flex", flexDirection: "row" }}>
                            {Array.from({ length: columnsRight }).map((_, c) => {
                                if (seatsCount >= seatsTotal) return null;
                                seatsCount++;
                                const seatId = `${floor}-${r + 1}-R-${c + 1}`;
                                return (
                                    <SeatInde
                                        key={seatId}
                                        seatId={seatId}
                                        isSpecial={specialSeats.includes(seatId)}
                                        onToggle={() => toggleSpecialSeat(r + 1, c + 1, floor)}
                                        seatLabel={seatLabels[seatId] || ""}
                                        onLabelChange={handleLabelChange}
                                        existingLabels={getAllLabels()}
                                        isLabelUnique={isLabelUnique}
                                    />
                                );
                            })}
                        </Box>
                    </Box>
                ))}

                {/* Asientos traseros */}
                {showRearSeats && seatsCount < seatsTotal && (
                    <Box sx={{ display: "flex", justifyContent: "start", mt: 1, gap: 1 }}>
                        {Array.from({ length: Math.min(2, seatsTotal - seatsCount) }).map(
                            (_, i) => {
                                seatsCount++;
                                const seatId = `${floor}-rear-${i + 1}`;
                                return (
                                    <SeatInde
                                        key={seatId}
                                        seatId={seatId}
                                        isSpecial={specialSeats.includes(seatId)}
                                        onToggle={() => toggleSpecialSeat(rows + 1, i + 1, floor)}
                                        seatLabel={seatLabels[seatId] || ""}
                                        onLabelChange={handleLabelChange}
                                        existingLabels={getAllLabels()}
                                        isLabelUnique={isLabelUnique}
                                    />
                                );
                            }
                        )}
                    </Box>
                )}
            </Box>
        );
    }
);

FloorLayoutInde.displayName = "FloorLayout";