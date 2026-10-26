// components/layouts/VanLayout.tsx
import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { LayoutProps } from "./types";
import type { JSX } from "react";
import type { VehicleSeat } from "../../../types/Route.type";

export const VanLayout = ({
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
        width={40}
      />

      {/* Espacio para motor/consola */}
      <Box sx={{ width: 7 }} />

      {/* Copiloto */}
      {seatsCount < seatsTotal && createSeat(1, "R", 1, 40)}
    </Box>
  );

  // Fila 2: 3 asientos delanteros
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
        {seatsCount < seatsTotal && createSeat(2, "C", 1, 35)}
        <Box sx={{ width: 40 }} />
        {seatsCount < seatsTotal && createSeat(2, "R", 1, 35)}
      </Box>
    );
  }

  // Fila 3: 3 asientos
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
        {seatsCount < seatsTotal && createSeat(3, "L", 1, 35)}
        {seatsCount < seatsTotal && createSeat(3, "C", 1, 35)}
        <Box sx={{ width: 40 }} />
        {seatsCount < seatsTotal && createSeat(3, "R", 1, 35)}
      </Box>
    );
  }

  // Fila 4: 3 asientos
  if (seatsCount < seatsTotal) {
    seats.push(
      <Box
        key="row-4"
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {seatsCount < seatsTotal && createSeat(4, "L", 1, 35)}
        {seatsCount < seatsTotal && createSeat(4, "C", 1, 35)}
        <Box sx={{ width: 40 }} />
        {seatsCount < seatsTotal && createSeat(4, "R", 1, 35)}
      </Box>
    );
  }

  // Fila 5: 3 asientos
  if (seatsCount < seatsTotal) {
    seats.push(
      <Box
        key="row-5"
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {seatsCount < seatsTotal && createSeat(5, "L", 1, 35)}
        {seatsCount < seatsTotal && createSeat(5, "C", 1, 35)}
        {seatsCount < seatsTotal && createSeat(5, "R", 1, 35)}
        {seatsCount < seatsTotal && createSeat(5, "R", 2, 35)}
      </Box>
    );
  }

  return <>{seats}</>;
};


export const generateVanLayoutSeats = (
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

  // 🚐 Fila 2: 3 asientos delanteros
  addSeat(
    "1-2-L-1",
    "SEGUNDA_IZQ",
    seatLabels["1-2-L-1"] || "Segunda Izquierda",
    "row_2_left",
    2,
    1
  );
  addSeat(
    "1-2-C-1",
    "SEGUNDA_CENTRO",
    seatLabels["1-2-C-1"] || "Segunda Centro",
    "row_2_center",
    2,
    2
  );
  addSeat(
    "1-2-R-1",
    "SEGUNDA_DER",
    seatLabels["1-2-R-1"] || "Segunda Derecha",
    "row_2_right",
    2,
    3
  );

  // 🚎 Fila 3: 3 asientos
  addSeat(
    "1-3-L-1",
    "TERCERA_IZQ",
    seatLabels["1-3-L-1"] || "Tercera Izquierda",
    "row_3_left",
    3,
    1
  );
  addSeat(
    "1-3-C-1",
    "TERCERA_CENTRO",
    seatLabels["1-3-C-1"] || "Tercera Centro",
    "row_3_center",
    3,
    2
  );
  addSeat(
    "1-3-R-1",
    "TERCERA_DER",
    seatLabels["1-3-R-1"] || "Tercera Derecha",
    "row_3_right",
    3,
    3
  );

  // 🚌 Fila 4: 3 asientos
  addSeat(
    "1-4-L-1",
    "CUARTA_IZQ",
    seatLabels["1-4-L-1"] || "Cuarta Izquierda",
    "row_4_left",
    4,
    1
  );
  addSeat(
    "1-4-C-1",
    "CUARTA_CENTRO",
    seatLabels["1-4-C-1"] || "Cuarta Centro",
    "row_4_center",
    4,
    2
  );
  addSeat(
    "1-4-R-1",
    "CUARTA_DER",
    seatLabels["1-4-R-1"] || "Cuarta Derecha",
    "row_4_right",
    4,
    3
  );

  // 🚍 Fila 5: 4 asientos (uno extra derecho)
  addSeat(
    "1-5-L-1",
    "QUINTA_IZQ",
    seatLabels["1-5-L-1"] || "Quinta Izquierda",
    "row_5_left",
    5,
    1
  );
  addSeat(
    "1-5-C-1",
    "QUINTA_CENTRO",
    seatLabels["1-5-C-1"] || "Quinta Centro",
    "row_5_center",
    5,
    2
  );
  addSeat(
    "1-5-R-1",
    "QUINTA_DER",
    seatLabels["1-5-R-1"] || "Quinta Derecha",
    "row_5_right",
    5,
    3
  );
  addSeat(
    "1-5-R-2",
    "QUINTA_EXTRA",
    seatLabels["1-5-R-2"] || "Quinta Extra Derecha",
    "row_5_extra",
    5,
    4
  );

  return seats;
};
