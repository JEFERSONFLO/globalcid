import { Box } from "@mui/material";
import { memo, useEffect, useState } from "react";
import type { VehicleSeat } from "../../types/Route.type";
import { Seat } from "../../modals/render/Seat";

interface FloorLayoutViewProps {
    seats: VehicleSeat[];
    floorConfig: {
        rows: number;
        columns: { left: number; right: number };
        showRearSeats: boolean;
        specialSeats: string[];
    };
    onSeatNameChange: (seatId: string, newName: string) => void;
}

export const FloorLayoutView = memo(
    ({ seats, floorConfig, onSeatNameChange }: FloorLayoutViewProps) => {
        const [seatLabels, setSeatLabels] = useState<Record<string, string>>({});

        useEffect(() => {
            const labels: Record<string, string> = {};
            seats.forEach((s) => (labels[s.id] = s.name));
            setSeatLabels(labels);
        }, [seats]);

        const handleLabelChange = (seatId: string, newLabel: string) => {
            setSeatLabels((prev) => ({ ...prev, [seatId]: newLabel }));
            onSeatNameChange(seatId, newLabel);
        };

        const isLabelUnique = (label: string, excludeSeatId?: string): boolean => {
            const normalized = label.trim().toLowerCase();
            return !Object.entries(seatLabels).some(
                ([id, existing]) =>
                    id !== excludeSeatId && existing.trim().toLowerCase() === normalized
            );
        };

        // Organizar asientos por posición
        const driverSeat = seats.find((s) => s.position === "driver");
        const rearSeats = seats.filter((s) => s.position === "rear");
        const leftSeats = seats.filter((s) => s.position === "left");
        const rightSeats = seats.filter((s) => s.position === "right");

        // Agrupar asientos por fila
        const groupSeatsByRow = (seatList: VehicleSeat[]) => {
            return seatList.reduce<Record<number, VehicleSeat[]>>((acc, seat) => {
                const row = seat.row || 1;
                if (!acc[row]) acc[row] = [];
                acc[row].push(seat);
                return acc;
            }, {});
        };

        const leftByRow = groupSeatsByRow(leftSeats);
        const rightByRow = groupSeatsByRow(rightSeats);

        return (
            <Box>
                {/* Asiento del conductor */}
                {driverSeat && (
                    <Box sx={{ display: "flex", justifyContent: "start", mb: 2 }}>
                        <Box
                            sx={{
                                position: "relative",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                            }}
                        >
                            <Seat
                                key={driverSeat.id}
                                seatId={driverSeat.id}
                                isSpecial={driverSeat.isSpecial}
                                onToggle={() => { }}
                                isDriver={true}
                                seatLabel={seatLabels[driverSeat.id]}
                                onLabelChange={(seatId, label) => handleLabelChange(seatId, label)}
                                isLabelUnique={isLabelUnique}
                            />
                        </Box>
                    </Box>
                )}

                {/* Asientos principales organizados por filas */}
                {Array.from({ length: floorConfig.rows }).map((_, rowIndex) => {
                    const row = rowIndex + 1;
                    const currentLeftSeats = leftByRow[row] || [];
                    const currentRightSeats = rightByRow[row] || [];

                    return (
                        <Box
                            key={`row-${row}`}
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
                                {Array.from({ length: floorConfig.columns.left }).map((_, colIndex) => {
                                    const col = colIndex + 1;
                                    const seat = currentLeftSeats.find(s => s.column === col);

                                    if (!seat) return null;

                                    return (
                                        <Seat
                                            key={seat.id}
                                            seatId={seat.id}
                                            isSpecial={seat.isSpecial}
                                            onToggle={() => { }}
                                            seatLabel={seatLabels[seat.id]}
                                            onLabelChange={(seatId, label) => handleLabelChange(seatId, label)}
                                            isLabelUnique={isLabelUnique}
                                        />
                                    );
                                })}
                            </Box>

                            {/* Pasillo */}
                            <Box sx={{ width: 20, mx: 2 }}></Box>

                            {/* Columna derecha */}
                            <Box sx={{ display: "flex", flexDirection: "row" }}>
                                {Array.from({ length: floorConfig.columns.right }).map((_, colIndex) => {
                                    const col = colIndex + 1;
                                    const seat = currentRightSeats.find(s => s.column === col);

                                    if (!seat) return null;

                                    return (
                                        <Seat
                                            key={seat.id}
                                            seatId={seat.id}
                                            isSpecial={seat.isSpecial}
                                            onToggle={() => { }}
                                            seatLabel={seatLabels[seat.id]}
                                            onLabelChange={(seatId, label) => handleLabelChange(seatId, label)}
                                            isLabelUnique={isLabelUnique}
                                        />
                                    );
                                })}
                            </Box>
                        </Box>
                    );
                })}

                {/* Asientos traseros */}
                {floorConfig.showRearSeats && rearSeats.length > 0 && (
                    <Box sx={{ display: "flex", justifyContent: "start", mt: 1, gap: 1 }}>
                        {rearSeats.map((seat) => (
                            <Seat
                                key={seat.id}
                                seatId={seat.id}
                                isSpecial={seat.isSpecial}
                                onToggle={() => { }}
                                seatLabel={seatLabels[seat.id]}
                                onLabelChange={(seatId, label) => handleLabelChange(seatId, label)}
                                isLabelUnique={isLabelUnique}
                            />
                        ))}
                    </Box>
                )}
            </Box>
        );
    }
);

FloorLayoutView.displayName = "FloorLayoutView";