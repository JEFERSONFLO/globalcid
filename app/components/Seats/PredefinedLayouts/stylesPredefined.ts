import { colors } from "@/theme/colors";
import { Dimensions, StyleSheet } from "react-native";

const { width, height } = Dimensions.get("window");

export const stylesPredefined = StyleSheet.create({
    seatsContainer: {},
    seatButton: {
        padding: width * 0.04,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: width * 0.025,
        marginBottom: height * 0.015,
        backgroundColor: colors.white,
    },
    seatInfoContainer: {
        flexDirection: "column",
    },
    seatText: {
        color: colors.muted,
        fontSize: 16,
        fontWeight: "500",
    },
    seatPositionText: {
        color: colors.muted,
        fontSize: 14,
        marginTop: 4,
    },
    seatPositionTextSelected: {
        color: colors.light,
    },
    seatSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    seatTextSelected: {
        color: colors.white,
        fontWeight: "bold",
    },
    layout4: { gap: 12 },
    layout6: { gap: 12 },
    layout10: { gap: 12 },
    layout14: { gap: 12 },
    layoutDefault: { gap: 12 },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginVertical: 8,
    },

    driverBox: {
        backgroundColor: colors.dark,
        borderRadius: 8,
        marginRight: 16,
        paddingVertical: 25,
        paddingHorizontal: 25,
    },

    driverText: {
        color: colors.white,
        fontWeight: "bold",
    },
    seatOccupied: {
        backgroundColor: colors.error,
        borderColor: colors.border,
    },
    seatTextOccupied: {
        color: colors.white,
        textDecorationLine: "line-through",
    },
    dynamicGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginTop: 12,
    },
});
