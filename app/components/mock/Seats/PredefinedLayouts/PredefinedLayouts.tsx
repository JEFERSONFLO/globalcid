// PredefinedLayouts.tsx
import React from "react";
import { View, Dimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import SeatItemDefined from "./SeatItemDefined";
import { stylesPredefined } from "./stylesPredefined";

type Seat = {
  id: number;
  seatIndex: number;
  position: string;
  isAvailable: boolean;
  isBack?: boolean;
  mainColumn?: "left" | "right";
  subColumn?: number;
};

type Props = {
  seats: Seat[];
  selectedSeats: number[];
  toggleSeatSelection: (
    id: number,
    seatIndex: number,
    isAvailable: boolean
  ) => void;
};

const { width } = Dimensions.get("window");

// 🔹 Función para agrupar asientos por columna y fila
const groupSeatsByRowAndColumn = (
  seats: Seat[]
): {
  [column: string]: { [row: string]: Seat[] };
} => {
  const grouped: { [column: string]: { [row: string]: Seat[] } } = {};

  seats.forEach((seat) => {
    const column = seat.isBack ? "back" : seat.mainColumn || "left";
    const row = seat.position.charAt(0);

    if (!grouped[column]) grouped[column] = {};
    if (!grouped[column][row]) grouped[column][row] = [];

    grouped[column][row].push(seat);
  });

  // Ordenar los asientos dentro de cada fila por subColumn o seatIndex
  for (const col of Object.keys(grouped)) {
    for (const row of Object.keys(grouped[col])) {
      grouped[col][row].sort(
        (a, b) => (a.subColumn || a.seatIndex) - (b.subColumn || b.seatIndex)
      );
    }
  }

  return grouped;
};

export default function PredefinedLayouts({
  seats,
  selectedSeats,
  toggleSeatSelection,
}: Props) {
  const sizeSeat = width * 0.12;

  const renderSeat = (seat: Seat) => (
    <SeatItemDefined
      key={seat.id}
      seat={seat}
      isSelected={selectedSeats.includes(seat.id)}
      toggleSeatSelection={toggleSeatSelection}
    />
  );

  // 🔹 Agrupar todos los asientos
  const groupedSeats = groupSeatsByRowAndColumn(seats);

  // 🔹 Obtener letras de filas ordenadas para cada columna
  const leftRows = groupedSeats.left
    ? Object.keys(groupedSeats.left).sort()
    : [];
  const rightRows = groupedSeats.right
    ? Object.keys(groupedSeats.right).sort()
    : [];
  const backRows = groupedSeats.back
    ? Object.keys(groupedSeats.back).sort()
    : [];

  return (
    <View style={stylesPredefined.layoutDefault}>
      {/* 🔸 Fila del conductor - Centrada */}
      <View style={stylesPredefined.row}>
        <View style={stylesPredefined.driverBox}>
          <MaterialCommunityIcons
            name="steering"
            size={sizeSeat}
            color="white"
          />
        </View>
      </View>

      {/* 🔸 Layout principal con izquierda, pasillo y derecha */}
      <View style={stylesPredefined.mainLayout}>
        {/* Columna izquierda */}
        <View style={stylesPredefined.sideColumn}>
          {leftRows.map((row) => (
            <View key={`left-${row}`} style={stylesPredefined.row}>
              {groupedSeats.left[row].map(renderSeat)}
            </View>
          ))}
        </View>

        {/* Pasillo central */}
        <View style={stylesPredefined.aisle} />

        {/* Columna derecha */}
        <View style={stylesPredefined.rightColumn}>
          {rightRows.map((row) => (
            <View key={`right-${row}`} style={stylesPredefined.row}>
              {groupedSeats.right[row].map(renderSeat)}
            </View>
          ))}
        </View>
      </View>

      {/* 🔸 Parte trasera - Centrada */}
      {backRows.length > 0 && (
        <View style={stylesPredefined.backSection}>
          {backRows.map((row) => (
            <View key={`back-${row}`} style={stylesPredefined.backRow}>
              {groupedSeats.back[row].map(renderSeat)}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
