// components/layouts/PickupLayout.tsx
import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { JSX } from "react";
import type { LayoutProps } from "./types";

export const PickupLayout = ({
    floor,
    specialSeats,
    toggleSpecialSeat,
    seatsTotal,
    seatLabels,
    handleLabelChange,
    getAllLabels,
    isLabelUnique,
}: LayoutProps) => { // QUITAR: & { seatsCount: number }
    let seatsCount = 0; // seatsCount se maneja internamente
    const seats: JSX.Element[] = [];

    const createSeat = (row: number, position: "L" | "R" | "C", colNum: number, width: number = 45) => {
        seatsCount++;
        const seatId = `${floor}-${row}-${position}-${colNum}`;
        return (
            <SeatInde
                key={seatId}
                seatId={seatId}
                isSpecial={specialSeats.includes(seatId)}
                onToggle={() => toggleSpecialSeat(row, colNum, floor)}
                seatLabel={seatLabels[seatId] || ""}
                onLabelChange={handleLabelChange}
                existingLabels={getAllLabels()}
                isLabelUnique={isLabelUnique}
                width={width}
            />
        );
    };

    // Fila 1: Conductor y Copiloto
    seats.push(
        <Box
            key="row-1"
            sx={{ display: "flex", gap: 3, justifyContent: "center" }}
        >
            <SeatInde
                seatId={`${floor}-driver`}
                isSpecial={specialSeats.includes(`${floor}-driver`)}
                onToggle={() => toggleSpecialSeat(0, 0, floor)}
                isDriver={true}
                seatLabel={seatLabels[`${floor}-driver`] || ""}
                onLabelChange={handleLabelChange}
                existingLabels={getAllLabels()}
                isLabelUnique={isLabelUnique}
                width={45}
            />
            {seatsCount < seatsTotal && createSeat(1, "R", 1, 45)}
        </Box>
    );

    // Fila 2: Asientos traseros (en pickups con cabina doble)
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-2"
                sx={{ display: "flex", gap: 2, justifyContent: "center" }}
            >
                {seatsCount < seatsTotal && createSeat(2, "L", 1, 45)}
                {seatsCount < seatsTotal && createSeat(2, "R", 1, 45)}
            </Box>
        );
    }

    return <>{seats}</>;
};