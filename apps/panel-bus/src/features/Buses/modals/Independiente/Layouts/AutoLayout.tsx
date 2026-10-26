// components/layouts/AutoLayout.tsx
import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { LayoutProps } from "./types";
import type { JSX } from "react";
import type { VehicleSeat } from "../../../types/Route.type";

/**
 * 🧩 Layout visual del automóvil (4–5 asientos)
 */
export const AutoLayout = ({
    floor,
    specialSeats,
    toggleSpecialSeat,
    seatsTotal,
    seatLabels,
    handleLabelChange,
    getAllLabels,
    isLabelUnique,
}: LayoutProps) => {
    let seatsCount = 0;
    const seats: JSX.Element[] = [];

    // Crear asiento normal
    const createSeat = (
        row: number,
        position: "L" | "R" | "C",
        colNum: number,
        width: number = 45
    ) => {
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

    // Crear asiento trasero central (más angosto)
    const createRearSeat = (position: number) => {
        seatsCount++;
        const seatId = `${floor}-rear-${position}`;
        return (
            <SeatInde
                key={seatId}
                seatId={seatId}
                isSpecial={specialSeats.includes(seatId)}
                onToggle={() => toggleSpecialSeat(3, position, floor)}
                seatLabel={seatLabels[seatId] || ""}
                onLabelChange={handleLabelChange}
                existingLabels={getAllLabels()}
                isLabelUnique={isLabelUnique}
                width={35}
            />
        );
    };

    // Fila 1: Conductor y copiloto
    seats.push(
        <Box
            key="row-1"
            sx={{
                display: "flex",
                gap: 2,
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            {/* Conductor */}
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
            {/* Copiloto */}
            {seatsCount < seatsTotal && createSeat(1, "R", 1, 45)}
        </Box>
    );

    // Fila 2: Asientos traseros (3 asientos)
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-2"
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(2, "L", 1, 35)}
                {seatsCount < seatsTotal && createRearSeat(1)}
                {seatsCount < seatsTotal && createSeat(2, "R", 1, 35)}
            </Box>
        );
    }

    return <>{seats}</>;
};

/**
 * ⚙️ Generador de estructura de asientos del layout "auto"
 * Devuelve un arreglo de VehicleSeat para guardar o renderizar.
 */
export const generateAutoLayoutSeats = (
    seatLabels: Record<string, string>,
    specialSeats: string[]
): VehicleSeat[] => {
    const seats: VehicleSeat[] = [];
    let positionIndex = 0;

    const addSeat = (
        id: string,
        seatCode: string,
        name: string,
        position: string,
        row: number,
        column: number
    ) => {
        seats.push({
            id,
            seatCode,
            name,
            position,
            row,
            column,
            floor: 1,
            status: "ACTIVE",
            isSpecial: specialSeats.includes(id),
            positionIndex: positionIndex++,
            meta: undefined,
        });
    };

    // Conductor
    addSeat(
        "1-driver",
        "CONDUCTOR",
        seatLabels["1-driver"] || "Conductor",
        "driver",
        0,
        0
    );

    // Copiloto
    addSeat(
        "1-1-R-1",
        "COPILOTO",
        seatLabels["1-1-R-1"] || "Copiloto",
        "copilot",
        1,
        1
    );

    // Traseros
    addSeat(
        "1-2-L-1",
        "TRASERO_IZQ",
        seatLabels["1-2-L-1"] || "Trasero Izquierdo",
        "rear_left",
        2,
        1
    );

    addSeat(
        "1-rear-1",
        "TRASERO_CENTRAL",
        seatLabels["1-rear-1"] || "Trasero Central",
        "rear_center",
        2,
        2
    );

    addSeat(
        "1-2-R-1",
        "TRASERO_DER",
        seatLabels["1-2-R-1"] || "Trasero Derecho",
        "rear_right",
        2,
        3
    );

    return seats;
};
