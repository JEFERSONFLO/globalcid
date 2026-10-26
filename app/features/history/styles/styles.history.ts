import { colors } from "@/theme/colors";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.light,
    },
    container: {
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    // Filtro de estatus
    filterContainer: {
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        maxHeight: 60,
    },
    filterContent: {
        paddingHorizontal: 15,
        paddingVertical: 12,
        alignItems: "center",
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: colors.light,
        marginRight: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    filterButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    filterButtonText: {
        fontSize: 14,
        fontWeight: "500",
        color: colors.dark,
    },
    filterButtonTextActive: {
        color: colors.white,
    },
    section: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.dark,
        marginBottom: 12,
        paddingLeft: 5,
    },
    tripCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: colors.black,
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    cancelledTrip: {
        opacity: 0.7,
        borderLeftWidth: 4,
        borderLeftColor: colors.error,
    },
    // Nuevo header para badges
    cardHeader: {

        marginBottom: 12,

    },
    badgesContainer: {
        flexDirection: 'row',
        gap: 8,
        justifyContent: 'space-between', flex: 1,
    },
    // Trip Status Badge - más prominente
    tripStatusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: colors.primary,
    },
    tripStatusText: {
        color: colors.white,
        fontSize: 11,
        fontWeight: "700",
        textAlign: 'center',
    },
    // Reservation Status Badge - menos prominente
    reservationStatusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        backgroundColor: colors.gray,
    },
    reservationStatusText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: "600",
        textAlign: 'center',
    },
    driverInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 15,
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: colors.light,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    logoPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 40,
    },
    driverDetails: {
        flex: 1,
    },
    driverName: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.black,
        marginBottom: 4,
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        fontSize: 14,
        color: colors.dark,
        marginRight: 10,
    },
    carText: {
        fontSize: 13,
        color: colors.dark,
        opacity: 0.7,
    },
    routeContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    routeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
    routeDotDestination: {
        backgroundColor: colors.error,
    },
    routeLine: {
        flex: 1,
        height: 1,
        backgroundColor: colors.light,
        marginHorizontal: 4,
    },
    routeDetails: {
        marginBottom: 15,
    },
    routeText: {
        fontSize: 14,
        color: colors.dark,
        marginBottom: 6,
    },
    routeLabel: {
        fontWeight: "600",
        color: colors.black,
    },
    tripMeta: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    timeText: {
        fontSize: 14,
        fontWeight: "500",
        color: colors.dark,
    },
    durationText: {
        fontSize: 13,
        color: colors.dark,
        opacity: 0.8,
    },
    priceText: {
        fontSize: 16,
        fontWeight: "700",
        color: colors.primary,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
    },
    textMessage: {
        fontSize: 16,
        color: "#333",
        textAlign: "center",
    },
});