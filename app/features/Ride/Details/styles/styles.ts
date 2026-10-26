import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.light,
    },
    container: {
        flex: 1,
        backgroundColor: colors.light,
    },
    // Contenido principal
    content: {
        padding: 20,
        flex: 1,
        justifyContent: "center",
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 16,
    },
    section: {
        marginBottom: 24,
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
    },
    detailsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },
    detailItem: {
        flexGrow: 1,
        minWidth: "45%",
        backgroundColor: colors.light,
        borderRadius: 12,
        padding: 14,
        alignItems: "center",
    },
    fullWidthItem: {
        width: "100%",
    },
    detailLabel: {
        marginTop: 8,
        fontSize: 13,
        color: colors.muted,
    },
    detailValue: {
        marginTop: 4,
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
    },
    locationsSection: {
        marginBottom: 24,
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
    },
    locationItem: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    locationMarker: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginTop: 5,
        marginRight: 12,
    },
    pickupMarker: {
        backgroundColor: colors.primary,
    },
    destinationMarker: {
        backgroundColor: colors.error,
    },
    locationTextContainer: {
        flex: 1,
    },
    locationLabel: {
        fontSize: 13,
        color: colors.muted,
        marginBottom: 4,
    },
    locationAddress: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
    },
    locationDivider: {
        width: 2,
        height: 24,
        marginLeft: 5,
        marginVertical: 6,
        backgroundColor: colors.muted,
    },
    // Información del conductor
    driverSection: {
        marginBottom: 24,
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    driverProfile: {
        flexDirection: "row",
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    driverAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginRight: 16,
        borderWidth: 3,
        borderColor: colors.primary,
    },
    driverInfo: {
        flex: 1,
        justifyContent: "center",
    },
    driverName: {
        fontSize: 20,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 8,
    },
    driverMeta: {
        flexDirection: "column",
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 4,
    },
    ratingText: {
        fontSize: 16,
        color: colors.muted,
        marginLeft: 6,
    },
    vehicleText: {
        fontSize: 16,
        color: colors.muted,
    },
    // Footer
    footer: {
        marginTop: 20,
    },
    contactButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        padding: 16,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    contactButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "600",
        marginLeft: 8,
    },
    cancelButton: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.error,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    cancelButtonText: {
        color: colors.error,
        fontSize: 16,
        fontWeight: "600",
    },
    containerStado: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    statusBadge: {
        alignSelf: "flex-start",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    statusText: {
        color: colors.white,
        fontWeight: "600",
        fontSize: 14,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: colors.light,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: colors.primary,
    },
});
