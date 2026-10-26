import { colors } from "@/theme/colors";
import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.light,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: colors.white,
    },
    greeting: {
        fontSize: 20,
        fontWeight: "bold",
        color: colors.text,
    },
    subtitle: {
        fontSize: 14,
        color: colors.muted,
    },
    profileButton: {
        padding: 4,
    },
    statusCard: {
        margin: 16,
        borderRadius: 12,
        padding: 16,
        backgroundColor: colors.success,
    },
    statusContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    statusText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: "bold",
    },
    toggleButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    toggleText: {
        fontSize: 12,
        fontWeight: "bold",
    },
    section: {
        marginBottom: 24,
        paddingHorizontal: 16,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
    },
    viewAllText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: "500",
    },
    tripRequestCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    requestHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginBottom: 12,
    },
    tripRequestContent: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 12,
    },
    detailsButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: colors.light,
    },
    detailsButtonText: {
        color: colors.primary,
        fontSize: 12,
        fontWeight: "bold",
    },
    passengerInfo: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12,
    },
    avatarSmall: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
    passengerDetails: {
        flex: 1,
    },
    passengerName: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 4,
    },
    rating: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        fontSize: 14,
        color: colors.muted,
        marginLeft: 4,
    },
    tripDetails: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 16,
    },
    locationRow: {
        flexDirection: "row",
        marginBottom: 16,
    },
    locationRowSimple: {
        flexDirection: "row",
        marginBottom: 12,
    },
    locationMarker: {
        alignItems: "center",
        marginRight: 12,
    },
    locationMarkerSimple: {
        alignItems: "center",
        marginRight: 10,
    },
    marker: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    markerSmall: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dotLine: {
        width: 2,
        height: 20,
        backgroundColor: colors.border,
        marginVertical: 2,
    },
    dotLineSmall: {
        width: 1,
        height: 16,
        backgroundColor: colors.border,
        marginVertical: 2,
    },
    locationTexts: {
        flex: 1,
    },
    locationTextsSimple: {
        flex: 1,
    },
    location: {
        fontSize: 14,
        color: colors.text,
        marginBottom: 8,
    },
    locationSimple: {
        fontSize: 13,
        color: colors.text,
        marginBottom: 4,
    },
    tripStats: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
        paddingHorizontal: 8,
    },
    tripStat: {
        alignItems: "center",
    },
    tripStatValue: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 4,
    },
    tripStatLabel: {
        fontSize: 12,
        color: colors.muted,
    },
    requestActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 8,
    },
    rejectButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        flex: 1,
        justifyContent: "center",
        gap: 6,
    },
    acceptButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        flex: 1,
        justifyContent: "center",
        gap: 6,
    },
    actionText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: "bold",
    },
    actionTextSmall: {
        color: colors.white,
        fontSize: 12,
        fontWeight: "bold",
    },
    tripCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
    },
    tripActions: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    actionButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        flex: 1,
        marginHorizontal: 4,
        justifyContent: "center",
        gap: 4,
    },
    noTripCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 32,
        alignItems: "center",
        justifyContent: "center",
    },
    noTripText: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.muted,
        marginTop: 16,
        marginBottom: 4,
    },
    noTripSubtext: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
    },
    actionsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    actionCard: {
        width: "48%",
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        alignItems: "center",
    },
    actionIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    actionLabel: {
        fontSize: 14,
        color: colors.text,
        fontWeight: "500",
    },
    // Modal Styles
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        width: "85%",
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
        maxHeight: "80%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
    },
    passengerModalInfo: {
        alignItems: "center",
        marginBottom: 20,
    },
    modalAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginBottom: 12,
    },
    modalPassengerName: {
        fontSize: 20,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 4,
    },
    modalRating: {
        flexDirection: "row",
        alignItems: "center",
    },
    modalRatingText: {
        fontSize: 16,
        color: colors.muted,
        marginLeft: 4,
    },
    detailsList: {
        marginBottom: 24,
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        gap: 12,
    },
    detailLabel: {
        fontSize: 14,
        color: colors.muted,
        width: 120,
    },
    detailValue: {
        fontSize: 14,
        color: colors.text,
        fontWeight: "500",
        flex: 1,
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
    },
    modalButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
    },
    contentView: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding:1,
        marginBottom:10
    }
});