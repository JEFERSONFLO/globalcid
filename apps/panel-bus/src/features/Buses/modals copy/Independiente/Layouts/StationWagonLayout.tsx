// components/layouts/StationWagonLayout.tsx
import { Box } from "@mui/material";
import { SeatInde } from "../SeatInde";
import type { LayoutProps } from "./types";
import type { JSX } from "react";
import type { VehicleSeat } from "../../../types/Route.type";

export const StationWagonLayout = ({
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
        {/* Asiento trasero izquierdo */}
        {seatsCount < seatsTotal && createSeat(2, "L", 1, 40)}

        {/* Asiento trasero central */}
        {seatsCount < seatsTotal && createSeat(2, "C", 1, 35)}

        {/* Asiento trasero derecho */}
        {seatsCount < seatsTotal && createSeat(2, "R", 1, 40)}
      </Box>
    );
  }

  // Fila 3: Asientos traseros adicionales (2 asientos en la parte posterior)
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
        {/* Asiento trasero izquierdo adicional */}
        {seatsCount < seatsTotal && createSeat(3, "L", 1, 45)}
        {seatsCount < seatsTotal && createSeat(3, "C", 1, 35)}
        {/* Asiento trasero derecho adicional */}
        {seatsCount < seatsTotal && createSeat(3, "R", 1, 45)}
      </Box>
    );
  }

  return <>{seats}</>;
};
export const generateStationWagonLayoutSeats = (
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

  // 🧍‍♂️ Conductor
  addSeat(
    "1-driver",
    "CONDUCTOR",
    seatLabels["1-driver"] || "Conductor",
    "driver",
    1,
    1
  );

  // 👤 Copiloto
  addSeat(
    "1-1-R-1",
    "COPILOTO",
    seatLabels["1-1-R-1"] || "Copiloto",
    "copilot",
    1,
    2
  );

  // 🚗 Fila 2: tres asientos traseros
  addSeat(
    "1-2-L-1",
    "TRASERO_IZQ",
    seatLabels["1-2-L-1"] || "Trasero Izquierdo",
    "rear_left",
    2,
    1
  );

  addSeat(
    "1-2-C-1",
    "TRASERO_CENTRAL",
    seatLabels["1-2-C-1"] || "Trasero Central",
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

  // 🚙 Fila 3: asientos adicionales (izq, central, der)
  addSeat(
    "1-3-L-1",
    "POSTERIOR_IZQ",
    seatLabels["1-3-L-1"] || "Posterior Izquierdo",
    "rear_extra_left",
    3,
    1
  );

  addSeat(
    "1-3-C-1",
    "POSTERIOR_CENTRAL",
    seatLabels["1-3-C-1"] || "Posterior Central",
    "rear_extra_center",
    3,
    2
  );

  addSeat(
    "1-3-R-1",
    "POSTERIOR_DER",
    seatLabels["1-3-R-1"] || "Posterior Derecho",
    "rear_extra_right",
    3,
    3
  );

  return seats;
};
