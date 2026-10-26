// components/layouts/MinivanLayout.tsx
import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { LayoutProps } from "./types";
import type { JSX } from "react";
import type { VehicleSeat } from "../../../types/Route.type";

export const MinivanLayout = ({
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

  // Fila 1: Conductor y Copiloto
  seats.push(
    <Box
      key="row-1"
      sx={{
        display: "flex",
        gap: 4,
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
      {seatsCount < seatsTotal && createSeat(1, "R", 1, 45)}
    </Box>
  );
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
        {seatsCount < seatsTotal && createSeat(2, "L", 1, 40)}
        {seatsCount < seatsTotal && createSeat(2, "C", 1, 35)}
        {seatsCount < seatsTotal && createSeat(2, "R", 1, 40)}
      </Box>
    );
  }

  // Fila 3: Banqueta de 3 asientos
  if (seatsCount < seatsTotal) {
    seats.push(
      <Box
        key="row-3"
        sx={{
          display: "flex",

          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {seatsCount < seatsTotal && createSeat(3, "L", 1, 40)}
        {seatsCount < seatsTotal && createSeat(3, "C", 1, 35)}
        {seatsCount < seatsTotal && createSeat(3, "R", 1, 40)}
      </Box>
    );
  }
  return <>{seats}</>;
};
export const generateMinivanLayoutSeats = (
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

  // 🚐 Fila 2: Segunda fila con 3 asientos
  addSeat(
    "1-2-L-1",
    "SEGUNDA_IZQ",
    seatLabels["1-2-L-1"] || "Segunda Izquierda",
    "middle_left",
    2,
    1
  );

  addSeat(
    "1-2-C-1",
    "SEGUNDA_CENTRO",
    seatLabels["1-2-C-1"] || "Segunda Centro",
    "middle_center",
    2,
    2
  );

  addSeat(
    "1-2-R-1",
    "SEGUNDA_DER",
    seatLabels["1-2-R-1"] || "Segunda Derecha",
    "middle_right",
    2,
    3
  );

  // 🚗 Fila 3: Banqueta de 3 asientos traseros
  addSeat(
    "1-3-L-1",
    "TRASERA_IZQ",
    seatLabels["1-3-L-1"] || "Trasera Izquierda",
    "rear_left",
    3,
    1
  );

  addSeat(
    "1-3-C-1",
    "TRASERA_CENTRO",
    seatLabels["1-3-C-1"] || "Trasera Centro",
    "rear_center",
    3,
    2
  );

  addSeat(
    "1-3-R-1",
    "TRASERA_DER",
    seatLabels["1-3-R-1"] || "Trasera Derecha",
    "rear_right",
    3,
    3
  );

  return seats;
};