// components/layouts/DefaultLayout.tsx
import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { LayoutProps } from "./types";
import type { JSX } from "react";

export const DefaultLayout = ({
    floor,
    rows,
    columnsLeft,
    columnsRight,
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

    // Asiento del conductor
    seats.push(
        <Box
            key="row-driver"
            sx={{ display: "flex", justifyContent: "center" }}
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
        </Box>
    );

    // Filas regulares
    for (let row = 1; row <= rows && seatsCount < seatsTotal; row++) {
        const rowSeats: JSX.Element[] = [];

        for (
            let col = 1;
            col <= columnsLeft && seatsCount < seatsTotal;
            col++
        ) {
            rowSeats.push(createSeat(row, "L", col, 45));
        }

        for (
            let col = 1;
            col <= columnsRight && seatsCount < seatsTotal;
            col++
        ) {
            rowSeats.push(createSeat(row, "R", col, 45));
        }

        if (rowSeats.length > 0) {
            seats.push(
                <Box
                    key={`row-${row}`}
                    sx={{ display: "flex", gap: 1, justifyContent: "center" }}
                >
                    {rowSeats}
                </Box>
            );
        }
    }

    return <>{seats}</>;
};