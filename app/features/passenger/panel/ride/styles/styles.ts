import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.light,
    },
    scrollView: {
        flex: 1,
        padding: 16,
    },
    header: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        alignItems: "center",
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statusText: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 8,
    },
    timerContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    timerText: {
        fontSize: 16,
        color: colors.primary,
        marginLeft: 4,
        fontWeight: "600",
    },
    driverCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    driverInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    driverAvatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 12,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    driverDetails: {
        flex: 1,
    },
    driverName: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 4,
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        fontSize: 14,
        color: colors.muted,
        marginLeft: 4,
    },
    vehicleInfo: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.light,
        padding: 12,
        borderRadius: 8,
    },
    vehicleText: {
        fontSize: 14,
        color: colors.text,
        marginLeft: 8,
    },
    actionsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    actionButton: {
        flex: 1,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        borderRadius: 12,
        marginHorizontal: 4,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    chatButton: {
        backgroundColor: colors.primary,
    },
    callButton: {
        backgroundColor: colors.success,
    },
    mapButton: {
        backgroundColor: colors.info,
    },
    actionButtonText: {
        color: colors.white,
        fontWeight: "600",
        marginTop: 8,
    },
    // Nuevos estilos para la confirmación de recogida
    pickupButton: {
        backgroundColor: colors.primary,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    pickupButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
        marginLeft: 8,
    },
    pickedUpIndicator: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.success + "20", // 20% de opacidad
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.success,
    },
    pickedUpText: {
        color: colors.success,
        fontSize: 16,
        fontWeight: "bold",
        marginLeft: 8,
    },
    rideDetailsCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 16,
    },
    locationContainer: {
        marginBottom: 16,
    },
    locationItem: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    locationMarker: {
        width: 16,
        height: 16,
        borderRadius: 8,
        marginRight: 12,
        marginTop: 4,
    },
    originMarker: {
        backgroundColor: colors.success,
    },
    destinationMarker: {
        backgroundColor: colors.primary,
    },
    locationText: {
        flex: 1,
    },
    locationLabel: {
        fontSize: 14,
        color: colors.muted,
        marginBottom: 2,
    },
    locationAddress: {
        fontSize: 16,
        color: colors.text,
    },
    locationDivider: {
        height: 20,
        width: 2,
        backgroundColor: colors.border,
        marginLeft: 7,
        marginVertical: 4,
    },
    creditsContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.light,
        padding: 12,
        borderRadius: 8,
    },
    creditsText: {
        fontSize: 16,
        color: colors.text,
        fontWeight: "600",
        marginLeft: 8,
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        backgroundColor: colors.white,
    },
    cancelButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.error,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
    },
    cancelButtonText: {
        color: colors.error,
        fontSize: 16,
        fontWeight: "bold",
    },// 🔹 AGREGAR ESTE ESTILO NUEVO:
    photosButton: {
        backgroundColor: colors.secondary, 
     
    },

});