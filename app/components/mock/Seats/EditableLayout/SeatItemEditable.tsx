import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { stylesEdit } from "./stylesEdit";

type Seat = {
  id: number;
  seatIndex: number;
  position: string;
  isAvailable: boolean;
  width?: number;
};

type Props = {
  seat: Seat;
  isSelected: boolean;
  toggleSeatSelection: (
    id: number,
    seatIndex: number,
    isAvailable: boolean
  ) => void;
  onEdit: () => void;
};

export default function SeatItemEditable({
  seat,
  isSelected,
  toggleSeatSelection,
  onEdit,
}: Props) {
  const isOccupied = !seat.isAvailable;

  return (
    <TouchableOpacity
      key={seat.id}
      style={[
        stylesEdit.seatButton,
        isOccupied && stylesEdit.seatOccupied,
        isSelected && !isOccupied && stylesEdit.seatSelected,
        {
          borderStyle: "dashed",
          width: seat.width || 60,
          height: 60, // fijo
        },
      ]}
      onLongPress={onEdit}
      onPress={() =>
        toggleSeatSelection(seat.id, seat.seatIndex, seat.isAvailable)
      }
      disabled={isOccupied}
    >
      <View style={stylesEdit.seatInfoContainer}>
        <MaterialCommunityIcons
          name="seat-recline-normal"
          size={22}
          color={isOccupied ? "#aaa" : isSelected ? "#fff" : "#333"}
        />
        <Text
          style={[
            stylesEdit.seatText,
            isOccupied && stylesEdit.seatTextOccupied,
            isSelected && !isOccupied && stylesEdit.seatTextSelected,
          ]}
        >
          {seat.seatIndex}
        </Text>
        <Text
          style={[
            stylesEdit.seatPositionText,
            isSelected && !isOccupied && stylesEdit.seatPositionTextSelected,
          ]}
        >
          {seat.position}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
