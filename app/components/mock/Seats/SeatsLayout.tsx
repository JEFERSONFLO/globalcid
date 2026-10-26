import React from "react";
import { View } from "react-native";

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


  return (
    <View style={styles.seatsContainer}>

      <PredefinedLayouts
        seats={seats}
        selectedSeats={selectedSeats}
        toggleSeatSelection={toggleSeatSelection}
      />

    </View>
  );
}
