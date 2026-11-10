import { TripRequestInterface } from "@/features/mod/dashboard/interfaces/TripsRequest.interface";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface TripCardProps {
    trip: TripRequestInterface;
    onViewDetails?: (trip: TripRequestInterface) => void;
    onAccept?: (trip: TripRequestInterface) => void;
    onReject?: (tripId: string) => void;
}

const TripCard = ({ trip, onViewDetails, onAccept, onReject }: TripCardProps) => {
    const expiry = Date.parse(trip.expiresAt || '') || Date.parse(trip.createdAt) + 30_000;
    const [secondsLeft, setSecondsLeft] = useState(() => Math.max(0, Math.ceil((expiry - Date.now()) / 1000)));
    useEffect(() => {
        const update = () => setSecondsLeft(Math.max(0, Math.ceil((expiry - Date.now()) / 1000)));
        update();
        const interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, [expiry]);
    return (
        <View style={styles.tripRequestCard}>
            <View style={styles.requestHeader}>
                <View style={styles.passengerInfo}>
                    <Image
                        source={{ uri: trip.passengerAvatar || "https://randomuser.me/api/portraits/women/65.jpg" }}
                        style={styles.avatarSmall}
                    />
                    <View style={styles.passengerDetails}>
                        <Text style={styles.passengerName} numberOfLines={1}>{trip.passengerName}</Text>
                        <View style={styles.rating}>
                            <Ionicons name="star" size={14} color={colors.warning} />
                            <Text style={styles.ratingText}>{trip.rating}</Text>
                        </View>
                    </View>
                </View>
                {/* {onViewDetails && (
                    <TouchableOpacity
                        style={styles.detailsButton}
                        onPress={() => onViewDetails(trip)}
                    >
                        <Text style={styles.detailsButtonText}>Ver detalles</Text>
                    </TouchableOpacity>
                )} */}
            </View>

            <View style={styles.tripRequestContent}>
                <View style={styles.locationRowSimple}>
                    <View style={styles.locationMarkerSimple}>
                        <View style={[styles.markerSmall, { backgroundColor: colors.success }]} />
                        <View style={styles.dotLineSmall} />
                        <View style={[styles.markerSmall, { backgroundColor: colors.error }]} />
                    </View>
                    <View style={styles.locationTextsSimple}>
                        <Text style={styles.locationSimple} numberOfLines={1}>
                            {trip.pickup}
                        </Text>
                        <Text style={styles.locationSimple} numberOfLines={1}>
                            {trip.destination}
                        </Text>
                    </View>
                </View>

                {(onAccept || onReject) && (
                    <Text style={{ color: secondsLeft > 0 ? colors.primary : colors.error, fontWeight: "600", marginBottom: 8 }}>
                        {secondsLeft > 0 ? `Responde en ${secondsLeft} s` : "Tiempo de respuesta agotado"}
                    </Text>
                )}
                {(onAccept || onReject) && (
                    <View style={styles.requestActions}>
                        {onReject && (
                            <TouchableOpacity
                                style={[styles.rejectButton, { backgroundColor: colors.error }]}
                                disabled={secondsLeft === 0}
                                onPress={() => onReject(trip.id)}
                            >
                                <Ionicons name="close" size={16} color={colors.white} />
                                <Text style={styles.actionTextSmall}>Rechazar</Text>
                            </TouchableOpacity>
                        )}
                        {onAccept && (
                            <TouchableOpacity
                                style={[styles.acceptButton, { backgroundColor: colors.success }]}
                                disabled={secondsLeft === 0}
                                onPress={() => onAccept(trip)}
                            >
                                <Ionicons name="checkmark" size={16} color={colors.white} />
                                <Text style={styles.actionTextSmall}>Aceptar</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
};

export default TripCard;

const styles = StyleSheet.create({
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
        alignItems: "center", // Ajuste para que el botón se alinee correctamente
        marginBottom: 12,
    },
    passengerInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    avatarSmall: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
    passengerDetails: {
        flex: 1,
        flexShrink: 1, // permite que el texto se reduzca si es necesario
    },
    passengerName: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 4,
        flexShrink: 1, // evita que empuje el botón fuera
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
    detailsButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: colors.light,
        flexShrink: 0, // el botón no se encoge
    },
    detailsButtonText: {
        color: colors.primary,
        fontSize: 12,
        fontWeight: "bold",
    },
    tripRequestContent: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 12,
    },
    locationRowSimple: {
        flexDirection: "row",
        marginBottom: 12,
    },
    locationMarkerSimple: {
        alignItems: "center",
        marginRight: 10,
    },
    markerSmall: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dotLineSmall: {
        width: 1,
        height: 16,
        backgroundColor: colors.border,
        marginVertical: 2,
    },
    locationTextsSimple: {
        flex: 1,
    },
    locationSimple: {
        fontSize: 13,
        color: colors.text,
        marginBottom: 4,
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
    actionTextSmall: {
        color: colors.white,
        fontSize: 12,
        fontWeight: "bold",
    },
});
