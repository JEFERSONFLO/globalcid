import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAssignedStatus } from "../../detailsDriver/hooks/useAssignedStatus";
import { Driver } from "../types/props";

type Props = {
    item: Driver;
    onPress: () => void;
    showConnection?: boolean; // <-- opcional
};

export default function DriverCard({ item, onPress, showConnection = true }: Props) {
    const { isOnline, lastSeen } = useAssignedStatus(item.owner.id);

    return (
        <TouchableOpacity style={styles.driverCard} onPress={onPress}>
            {/* Header compacto */}
            <View style={styles.driverHeader}>
                <Text style={styles.driverName}>{item.owner.alias}</Text>

                {showConnection && isOnline !== undefined && (
                    <View style={[
                        styles.statusBadge,
                        isOnline ? styles.statusBadgeOnline : styles.statusBadgeOffline
                    ]}>
                        <View
                            style={[
                                styles.statusDot,
                                isOnline ? styles.statusDotOnline : styles.statusDotOffline,
                            ]}
                        />
                        <Text style={[
                            styles.statusText,
                            isOnline ? styles.statusTextOnline : styles.statusTextOffline
                        ]}>
                            {isOnline ? "En línea" : "Desconectado"}
                        </Text>
                    </View>
                )}

            </View>

            {/* Información compacta en fila */}
            <View style={styles.compactInfo}>
                <View style={styles.vehicleInfo}>
                    <Ionicons name="car-sport" size={16} color="#666" />
                    <Text style={styles.vehicleText}>
                        {item.brand ?? "Marca"} {item.model ?? "Modelo"}
                    </Text>
                    <Text style={styles.vehiclePlate}>{item.plate ?? "---"}</Text>
                </View>

                <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="people" size={14} color="#666" />
                        <Text style={styles.detailText}>
                            {item.totalAvailableSeats ?? 0}/{item?.seats ?? 0}
                        </Text>
                    </View>

                    <View style={styles.detailItem}>
                        <Ionicons name="star" size={14} color="#FFD700" />
                        <Text style={styles.detailText}>
                            {item.owner.driverScore.currentScore ?? 0}
                        </Text>
                    </View>
                </View>
            </View>

            {item.farePerSeat != null && (
                <Text style={{ color: "#7129B8", fontWeight: "700", marginTop: 4 }}>
                    S/ {Number(item.farePerSeat).toFixed(2)} por asiento
                </Text>
            )}

            {/* Estado de conexión compacto */}
            {showConnection && (isOnline !== undefined || lastSeen) && (
                <View style={styles.connectionStatus}>
                    <Ionicons
                        name={isOnline ? "wifi" : "time-outline"}
                        size={12}
                        color={isOnline ? "#28a745" : "#6c757d"}
                    />
                    <Text style={[styles.connectionText, { color: isOnline ? "#28a745" : "#6c757d" }]}>
                        {isOnline ? "Conectado ahora" : lastSeen ? `Últ. conexión: ${new Date(lastSeen).toLocaleDateString()}` : "Sin conexión"}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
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
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
    },
    statusBadgeOnline: {
        backgroundColor: '#e8f5e9',
        borderColor: '#c8e6c9',
    },
    statusBadgeOffline: {
        backgroundColor: '#f5f5f5',
        borderColor: '#e0e0e0',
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
        backgroundColor: '#757575',
    },
    statusText: {
        fontSize: 11,
        fontWeight: "600",
    },
    statusTextOnline: {
        color: '#2e7d32',
    },
    statusTextOffline: {
        color: '#424242',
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
