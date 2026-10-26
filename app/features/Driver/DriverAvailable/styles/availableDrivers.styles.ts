import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#fff",
    },
    wrapper: {
        flex: 1,
        backgroundColor: "#f8f8f8",
    },
    container: {
        paddingBottom: 40,
    },

    filtersContainer: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        marginHorizontal: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    filtersTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginBottom: 16,
    },
    filterInput: {
        backgroundColor: "#f9f9f9",
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        color: "#000",
        borderWidth: 1,
        borderColor: "#e8e8e8",
        marginBottom: 12,
    },
    dateInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f9f9f9",
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: "#e8e8e8",
        marginBottom: 12,
    },
    dateIcon: {
        marginRight: 10,
    },
    dateText: {
        fontSize: 16,
        color: "#000",
    },
    datePlaceholder: {
        fontSize: 16,
        color: "#999",
    },
    filterButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 10,
    },
    filterActionButton: {
        borderRadius: 12,
        padding: 14,
        alignItems: "center",
        flex: 1,
        marginHorizontal: 5,
    },
    applyButton: {
        backgroundColor: "#000",
    },
    resetButton: {
        backgroundColor: "#f0f0f0",
    },
    filterActionText: {
        fontSize: 16,
        fontWeight: "600",
    },
    listContainer: {
        paddingHorizontal: 20,
        marginTop: 10,
    },

    statusIndicator: {
        borderRadius: 12,
        paddingVertical: 4,
        paddingHorizontal: 10,
    },
    statusOnline: {
        backgroundColor: "#e8f5e9",
    },
    statusOffline: {
        backgroundColor: "#f5f5f5",
    },
    statusInRide: {
        backgroundColor: "#fff3e0",
    },




    driverDetails: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 12,
    },


    lastConnection: {
        borderTopWidth: 1,
        borderTopColor: "#f0f0f0",
        paddingTop: 12,
    },

    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
    },
    emptyText: {
        fontSize: 16,
        color: "#666",
        marginTop: 16,
    },

    connectionInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },




    nameContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
    },








    driverCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    driverHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    driverName: {
        fontSize: 16,
        fontWeight: "700",
        color: "#000",
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusDotOnline: {
        backgroundColor: '#28a745',
    },
    statusDotOffline: {
        backgroundColor: '#6c757d',
    },
    statusText: {
        fontSize: 11,
        fontWeight: "600",
    },
    compactInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    vehicleInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    vehicleText: {
        fontSize: 13,
        color: "#666",
        marginLeft: 6,
        marginRight: 8,
    },
    vehiclePlate: {
        fontSize: 12,
        fontWeight: "600",
        color: "#000",
        backgroundColor: "#f0f0f0",
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    detailsRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        marginLeft: 12,
    },
    detailText: {
        fontSize: 12,
        color: "#666",
        marginLeft: 4,
    },
    connectionStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    connectionText: {
        fontSize: 11,
        fontWeight: "400",
    },

});