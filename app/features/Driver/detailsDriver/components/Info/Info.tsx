import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useAssignedStatus } from "../../hooks/useAssignedStatus";
import { InfoProps } from "../../types/Props";
import { SkeletonInfo } from "./Skeleton/SkeletonInfo";
export default function Info({ driver, isLoading = false }: InfoProps) {
    const userId = driver?.user?.account.id;
    const { isOnline, statusData, lastSeen } = useAssignedStatus(userId);

    if (isLoading) return <SkeletonInfo isLoading />;
    const title = `${driver?.user?.first_name} ${driver?.user?.last_name}`;

    function formatTime12h(date: Date) {
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, "0");
        const ampm = hours >= 12 ? "pm" : "am";
        hours = hours % 12 || 12; // Convierte 0 a 12
        return `${hours}:${minutes} ${ampm}`;
    }

    return (
        <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
                <Image
                    source={{ uri: driver?.avatar || "" }}
                    style={styles.avatar}
                    resizeMode="cover"
                />

                <View
                    style={[
                        styles.statusIndicator,
                        isOnline ? styles.onlineIndicator : styles.offlineIndicator,
                    ]}
                />
            </View>
            <View style={styles.driverInfo}>
                <Text style={styles.driverName} numberOfLines={1} ellipsizeMode="tail">
                    {driver?.alias}
                </Text>

                <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={styles.ratingText}>{driver?.starRating || "5"} </Text>
                    <Text style={styles.tripsText}>
                        ({driver?.completedTripsCount} viajes)
                    </Text>
                </View>

                {/* 👇 Estado en línea o desconectado */}
                <Text style={styles.statusText}>
                    {isOnline
                        ? "En línea"
                        : (() => {
                            const date = new Date(lastSeen ?? "");
                            if (isNaN(date.getTime())) {
                                return "Sin conexión";
                            }
                            return `Desconectado desde: ${formatTime12h(date)}`;
                        })()}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    profileCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 8,
        /*     elevation: 4, */
        /* shadowColor: '#000', */
        /* shadowOpacity: 0.08,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 }, */
    },
    avatarContainer: {
        position: "relative",
        marginRight: 12,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        borderWidth: 2,
        borderColor: colors.border,
    },
    statusIndicator: {
        position: "absolute",
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 2,
        borderColor: "#fff",
    },
    onlineIndicator: {
        backgroundColor: colors.success,
    },
    offlineIndicator: {
        backgroundColor: colors.error,
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 4,
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 4,
    },
    ratingText: {
        fontSize: 15,
        fontWeight: "500",
        color: colors.text,
        marginLeft: 4,
        marginRight: 8,
    },
    tripsText: {
        fontSize: 13,
        color: colors.muted,
    },
    statusText: {
        fontSize: 13,
        color: colors.muted,
        marginTop: 4,
    },
});
