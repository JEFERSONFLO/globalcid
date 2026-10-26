import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { stylesPredefined } from "./stylesPredefined";


type Seat = {
    id: number;
    seatIndex: number;
    position: string;
    isAvailable: boolean;
};

type Props = {
    seat: Seat;
    isSelected: boolean;
    toggleSeatSelection: (
        id: number,
        seatIndex: number,
        isAvailable: boolean
    ) => void;
};

export default function SeatItemDefined({
    seat,
    isSelected,
    toggleSeatSelection,
}: Props) {
    const isOccupied = !seat.isAvailable;

    return (
        <TouchableOpacity
            key={seat.id}
            style={[
                stylesPredefined.seatButton,
                isOccupied && stylesPredefined.seatOccupied,
                isSelected && !isOccupied && stylesPredefined.seatSelected,
            ]}
            onPress={() =>
                toggleSeatSelection(seat.id, seat.seatIndex, seat.isAvailable)
            }
            disabled={isOccupied}
        >
            <View style={stylesPredefined.seatInfoContainer}>
                <MaterialCommunityIcons
                    name="seat-passenger"
                    size={22}
                    color={isOccupied ? "#aaa" : isSelected ? "#fff" : "#333"}
                />
                <Text
                    style={[
                        stylesPredefined.seatText,
                        isOccupied && stylesPredefined.seatTextOccupied,
                        isSelected && !isOccupied && stylesPredefined.seatTextSelected,
                    ]}
                >
                    {seat.seatIndex}
                </Text>
                <Text
                    style={[
                        stylesPredefined.seatPositionText,
                        isSelected && !isOccupied && stylesPredefined.seatPositionTextSelected,
                    ]}
                >
                    {seat.position}
                </Text>
            </View>
        </TouchableOpacity>
    );
}
