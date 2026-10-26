import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { LayoutProps } from "./types";
import type { JSX } from "react";

export const MicrobusLayout = ({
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

    const createSeat = (
        row: number,
        position: "L" | "R" | "C",
        colNum: number,
        width: number = 40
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

    // Fila 1: Conductor y Copiloto
    seats.push(
        <Box
            key="row-1"
            sx={{
                display: "flex",
                gap: 3,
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

            {/* Espacio para motor/consola */}
            <Box sx={{ width: 50 }} />

            {/* Copiloto */}
            {seatsCount < seatsTotal && createSeat(1, "R", 1, 45)}
        </Box>
    );

    // Fila 2: 4 asientos (2 izquierda + 2 derecha)
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-2"
                sx={{
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(2, "L", 1, 38)}
                {seatsCount < seatsTotal && createSeat(2, "L", 2, 35)}
                <Box sx={{ width: 20 }} />
                {seatsCount < seatsTotal && createSeat(2, "R", 1, 35)}
                {seatsCount < seatsTotal && createSeat(2, "R", 2, 38)}
            </Box>
        );
    }

    // Fila 3: 4 asientos
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-3"
                sx={{
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(3, "L", 1, 38)}
                {seatsCount < seatsTotal && createSeat(3, "L", 2, 35)}
                <Box sx={{ width: 20 }} />
                {seatsCount < seatsTotal && createSeat(3, "R", 1, 35)}
                {seatsCount < seatsTotal && createSeat(3, "R", 2, 38)}
            </Box>
        );
    }

    // Fila 4: 4 asientos
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-4"
                sx={{
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(4, "L", 1, 38)}
                {seatsCount < seatsTotal && createSeat(4, "L", 2, 35)}
                <Box sx={{ width: 20 }} />
                {seatsCount < seatsTotal && createSeat(4, "R", 1, 35)}
                {seatsCount < seatsTotal && createSeat(4, "R", 2, 38)}
            </Box>
        );
    }

    // Fila 5: 4 asientos
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-5"
                sx={{
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(5, "L", 1, 38)}
                {seatsCount < seatsTotal && createSeat(5, "L", 2, 35)}
                <Box sx={{ width: 20 }} />
                {seatsCount < seatsTotal && createSeat(5, "R", 1, 35)}
                {seatsCount < seatsTotal && createSeat(5, "R", 2, 38)}
            </Box>
        );
    }

    // Fila 6: 4 asientos
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-6"
                sx={{
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(6, "L", 1, 38)}
                {seatsCount < seatsTotal && createSeat(6, "L", 2, 35)}
                <Box sx={{ width: 20 }} />
                {seatsCount < seatsTotal && createSeat(6, "R", 1, 35)}
                {seatsCount < seatsTotal && createSeat(6, "R", 2, 38)}
            </Box>
        );
    }

    // Fila 7: 4 asientos
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-7"
                sx={{
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(7, "L", 1, 45)}
                {seatsCount < seatsTotal && createSeat(7, "L", 2, 40)}

                {seatsCount < seatsTotal && createSeat(7, "R", 1, 40)}
                {seatsCount < seatsTotal && createSeat(7, "R", 2, 45)}
            </Box>
        );
    }

    // Fila 8: 1 asiento final (para completar 25)
    if (seatsCount < seatsTotal) {
        seats.push(
            <Box
                key="row-8"
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                {seatsCount < seatsTotal && createSeat(8, "C", 1, 42)}
            </Box>
        );
    }

    return <>{seats}</>;
};

/**
 * ⚙️ Generador de estructura de asientos del layout "microbus"
 * Devuelve un arreglo de VehicleSeat según la estructura visual del MicrobusLayout.
 */
import type { VehicleSeat } from "../../../types/Route.type";

export const generateMicrobusLayoutSeats = (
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

    // 🧍‍♂️ Fila 1: Conductor y Copiloto
    addSeat(
        "1-driver",
        "CONDUCTOR",
        seatLabels["1-driver"] || "Conductor",
        "driver",
        1,
        1
    );
    addSeat(
        "1-1-R-1",
        "COPILOTO",
        seatLabels["1-1-R-1"] || "Copiloto",
        "copilot",
        1,
        2
    );

    // 🚐 Filas 2 a 7: 4 asientos por fila (2 izquierda + 2 derecha)
    for (let row = 2; row <= 7; row++) {
        addSeat(
            `1-${row}-L-1`,
            `F${row}_IZQ_1`,
            seatLabels[`1-${row}-L-1`] || `Fila ${row} Izq 1`,
            `row_${row}_left_1`,
            row,
            1
        );
        addSeat(
            `1-${row}-L-2`,
            `F${row}_IZQ_2`,
            seatLabels[`1-${row}-L-2`] || `Fila ${row} Izq 2`,
            `row_${row}_left_2`,
            row,
            2
        );
        addSeat(
            `1-${row}-R-1`,
            `F${row}_DER_1`,
            seatLabels[`1-${row}-R-1`] || `Fila ${row} Der 1`,
            `row_${row}_right_1`,
            row,
            3
        );
        addSeat(
            `1-${row}-R-2`,
            `F${row}_DER_2`,
            seatLabels[`1-${row}-R-2`] || `Fila ${row} Der 2`,
            `row_${row}_right_2`,
            row,
            4
        );
    }

    // 🪑 Fila 8: asiento central final
    addSeat(
        "1-8-C-1",
        "ULTIMO",
        seatLabels["1-8-C-1"] || "Último Asiento",
        "row_8_center",
        8,
        1
    );

    return seats;
};
