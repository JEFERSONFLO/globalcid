import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/seat/styles";

type Props = {
    seat: { id: number; seatIndex: number; position: string; isAvailable: boolean };
    isSelected: boolean;
    toggleSeatSelection: (id: number, seatIndex: number, isAvailable: boolean) => void;
    readonly?: boolean; // 👈 nueva prop
};

export default function SeatItem({
    seat,
    isSelected,
    toggleSeatSelection, readonly
}: Props) {
    const isOccupied = !seat.isAvailable;

    return (
        <TouchableOpacity
            key={seat.id}
            style={[
                styles.seatButton,
                isOccupied && styles.seatOccupied,
                isSelected && !isOccupied && styles.seatSelected,
            ]}
            onPress={() => toggleSeatSelection(seat.id, seat.seatIndex, seat.isAvailable)}
            disabled={isOccupied } // 🚫 bloquea si está en modo vista
        >
            <View style={styles.seatInfoContainer}>
                <MaterialCommunityIcons
                    name="seat-passenger"
                    size={24}
                    color={isOccupied ? "#aaa" : isSelected ? "#007bff" : "#333"}
                />
                <Text
                    style={[
                        styles.seatText,
                        isOccupied && styles.seatTextOccupied,
                        isSelected && !isOccupied && styles.seatTextSelected,
                    ]}
                >
                    Asiento {seat.seatIndex}
                </Text>
                <Text
                    style={[
                        styles.seatPositionText,
                        isSelected && !isOccupied && styles.seatPositionTextSelected,
                    ]}
                >
                    {/* {seat.position} */}
                </Text>
            </View>
        </TouchableOpacity>
    );
}
