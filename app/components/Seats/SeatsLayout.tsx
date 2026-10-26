import React from "react";
import { View } from "react-native";

import EditableLayout from "./EditableLayout/EditableLayout";
import PredefinedLayouts from "./PredefinedLayouts/PredefinedLayouts";
import { styles } from "./styles";

type Seat = {
  id: number;
  seatIndex: number;
  position: string;
  isAvailable: boolean;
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

export default function SeatsLayout({
  seats,
  selectedSeats,
  toggleSeatSelection,
}: Props) {
  const predefined = [4,6, 7, 10, 14].includes(seats.length);

  return (
    <View style={styles.seatsContainer}>
      {predefined ? (
        <PredefinedLayouts
          seats={seats}
          selectedSeats={selectedSeats}
          toggleSeatSelection={toggleSeatSelection}
        />
      ) : (
        <EditableLayout
          seats={seats}
          selectedSeats={selectedSeats}
          toggleSeatSelection={toggleSeatSelection}
        />
      )}
    </View>
  );
}
