import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { colors } from '@/theme/colors';

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Armchair } from 'lucide-react-native';
import { SeatBookingStatus } from '../interfaces/Seat.driver.interface';
export interface SeatDisplayProps {
    seatId: string;
    isSpecial: boolean;
    seatLabel: string;
    width: number;
    position: string;
    isDriver?: boolean;
    isSelected: boolean;
    bookingStatus: SeatBookingStatus;
    onPress: (seatId: string, bookingStatus: SeatBookingStatus) => void;
}
export const SeatInde = ({
    isSelected,
    seatId,
    isSpecial,
    seatLabel,
    width,
    bookingStatus,
    position,
    isDriver = false, onPress
}: SeatDisplayProps) => {

    const isReserved = bookingStatus === "RESERVED";

    return (
        <TouchableOpacity
            activeOpacity={isReserved ? 1 : 0.8}
            style={[
                styles.seat,
                isSpecial && styles.specialSeat,
                isDriver && styles.driverSeat,
                isSelected && styles.selectedSeat,
                isReserved && styles.reservedSeat,
            ]}
            onPress={() => !isDriver && onPress(seatId, bookingStatus)}
            disabled={isReserved || isDriver}
        >
            {isDriver ? (
                <MaterialCommunityIcons name="steering" size={22} color="#000" />
            ) : (
                <Armchair
                    size={22}
                    color={
                        isReserved
                            ? "#fff"
                            : isSelected
                                ? "#fff"
                                : isSpecial
                                    ? "#fff"
                                    : "#000"
                    }
                />
            )}
            {!isDriver && seatLabel !== "" && (
                <Text
                    style={[
                        styles.label,
                        isSpecial && styles.labelSpecial,
                        isSelected && styles.labelSelected,
                        isReserved && styles.labelReserved,
                    ]}
                >
                    {seatLabel}
                </Text>
            )}
        </TouchableOpacity>
    );
}


SeatInde.displayName = "SeatItem";


const styles = StyleSheet.create({
    seat: {
        width: 60,
        height: 60,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#e9ecef",
        borderRadius: 8,
        margin: 4,
        borderWidth: 1,
        borderColor: "#dee2e6",
    },
    specialSeat: {
        backgroundColor: colors.primary,
    },
    driverSeat: {
        backgroundColor: colors.gray,
    },
    selectedSeat: {
        backgroundColor: colors.primary,
    },
    reservedSeat: {
        backgroundColor: colors.error,
    },
    label: {
        fontSize: 10,
        marginTop: 2,
        color: "#000",
    },
    labelSpecial: {
        color: "#fff",
    },
    labelSelected: {
        color: "#fff",
    },
    labelReserved: {
        color: "#fff",
    },
});