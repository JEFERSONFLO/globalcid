import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";
import { stylesPredefined } from "./stylesPredefined";
const { width, height } = Dimensions.get("window");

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
    const sizeSeat = width * 0.1;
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
                <MaterialIcons
                    name="event-seat"
                    size={sizeSeat}
                    color={isOccupied ? "#aaa" : isSelected ? "#fff" : "#333"}
                    style={{ transform: [{ rotate: "180deg" }] }}
                />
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