import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.light,
        marginBottom: 2
    },
    filterContainer: {
        backgroundColor: colors.white,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        maxHeight: 60,
    },
    filterContentContainer: {
        paddingHorizontal: 12,
        alignItems: "center",
        maxHeight: 50,
    },
    filterButton: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: colors.light,
        marginHorizontal: 4,
        minHeight: 32,
        justifyContent: "center",
    },
    filterButtonActive: {
        backgroundColor: colors.primary,
    },
    filterText: {
        color: colors.muted,
        fontWeight: "500",
        fontSize: 13,
    },
    filterTextActive: {
        color: colors.white,
    },
    scrollView: {
        flex: 1,
        padding: 16,
    },
    requestCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    requestHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 12,
    },
    passengerInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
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
    statusTime: {
        alignItems: "flex-end",
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginBottom: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "500",
    },
    timestamp: {
        fontSize: 12,
        color: colors.muted,
    },
    tripDetails: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 12,
    },
    locationRow: {
        flexDirection: "row",
        marginBottom: 12,
    },
    locationMarker: {
        alignItems: "center",
        marginRight: 12,
    },
    marker: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    dotLine: {
        width: 2,
        height: 20,
        backgroundColor: colors.border,
        marginVertical: 2,
    },
    locationTexts: {
        flex: 1,
    },
    location: {
        fontSize: 14,
        color: colors.text,
        marginBottom: 6,
    },
    tripStats: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12,
        paddingHorizontal: 8,
    },
    tripStat: {
        alignItems: "center",
    },
    tripStatValue: {
        fontSize: 14,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 2,
    },
    tripStatLabel: {
        fontSize: 12,
        color: colors.muted,
    },
    requestActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 12,
    },
    rejectButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        flex: 1,
        justifyContent: "center",
        gap: 6,
    },
    acceptButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        flex: 1,
        justifyContent: "center",
        gap: 6,
    },
    actionText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: "bold",
    },
    detailsButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
    },
    detailsButtonText: {
        color: colors.primary,
        fontWeight: "500",
        marginRight: 4,
    },
    emptyState: {
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.muted,
        marginTop: 16,
        marginBottom: 8,
    },
    emptyStateText: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
    },
    // Modal Styles
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        width: "90%",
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
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
});
