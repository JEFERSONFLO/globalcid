// stylesPredefined.ts
import { colors } from "@/theme/colors";
import { Dimensions, StyleSheet } from "react-native";

const { width, height } = Dimensions.get("window");

export const stylesPredefined = StyleSheet.create({
    seatsContainer: {},
    seatButton: {
        display: "flex",
        justifyContent: "center",
        textAlign: "center",
        alignItems: "center",
        width: width * 0.13, // Reducido ligeramente para mejor ajuste
        height: width * 0.13,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: width * 0.025,
        backgroundColor: colors.white,
        margin: 2, // Pequeño margen entre asientos
    },


    seatInfoContainer: {
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        width: "100%",
        height: "100%",
    },

    seatPositionText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: "bold",
        position: "absolute",
        top: "59%",
        left: "50%",
        transform: [{ translateX: -6 }, { translateY: -6 }], // Ajusta según el tamaño de tu texto
        textAlign: "center",
    },

    seatPositionTextSelected: {
        color: colors.text,
        fontSize: 10,
        fontWeight: "bold",
    },

    seatText: {
        color: colors.muted,
        fontSize: 14, // Reducido para mejor ajuste
        fontWeight: "500",
    },


    seatSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    seatTextSelected: {
        color: colors.white,
        fontWeight: "bold",
    },
    layoutDefault: {
        gap: 12,
        paddingHorizontal: 10,
        backgroundColor: colors.error,
        flex: 1,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 4, // Reducido margen vertical
    },
    driverBox: {
        backgroundColor: colors.dark,
        borderRadius: 8,
        width: width * 0.2,
        height: width * 0.2,
        justifyContent: "center",
        textAlign: "center",
        alignItems: "center",
        alignSelf: "center", // Centrar el conductor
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
    backSection: {
        marginTop: 20,
        borderTopWidth: 1,
        borderTopColor: "#ccc",
        paddingTop: 10,
        width: "100%",
    },
    // Nuevos estilos para el layout corregido
    mainLayout: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
    },
    sideColumn: {
        flex: 1,
        alignItems: "flex-start", // Izquierda alineada a la izquierda
    },
    rightColumn: {
        flex: 1,
        alignItems: "flex-end", // Derecha alineada a la derecha
    },
    aisle: {
        width: 40, // Pasillo más ancho
    },
    backRow: {
        flexDirection: "row",
        justifyContent: "center", // Centrar asientos traseros
        alignItems: "center",
        marginVertical: 4,
    },
});
