import React, { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    RefreshControl,
} from "react-native";

import { useFocusEffect } from "expo-router";

import Header from "@/components/Header";
import SeatsLayout from "@/components/Seats/SeatsLayout";
import { colors } from "@/theme/colors";

import { useCurrentTrip } from "../../dashboard/hooks/useCurrentTrip";
import { useSeat } from "../hooks/useSeat";
import { ReservationSeat } from "../services/seat.service";

const ModelScreen = () => {
    const { seats, loading, refresh } = useSeat();
    const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
    const [reserving, setReserving] = useState(false);
    const { refetch } = useCurrentTrip();

    // recarga cada vez que entras a la pantalla
    useFocusEffect(
        useCallback(() => {
            refresh();
        }, [refresh])
    );

    const toggleSeatSelection = (
        seatId: number,
        _seatIndex: number,
        _isAvailable: boolean
    ) => {
        setSelectedSeats((prev) =>
            prev.includes(seatId)
                ? prev.filter((id) => id !== seatId)
                : [...prev, seatId]
        );
    };

    const handleReservation = async () => {
        if (selectedSeats.length === 0) {
            Alert.alert("Aviso", "Selecciona al menos un asiento.");
            return;
        }

        setReserving(true);
        try {
            const payload = {
                id: selectedSeats.map(String),
                externalName: "Pasajero Test",
            };

            await ReservationSeat(payload);
            Alert.alert("Éxito", "Reserva realizada correctamente");

            await refresh();
            setSelectedSeats([]);
            await refetch();
        } catch (error) {
            console.log("Error reserva:", error);
            Alert.alert("Error", "No se pudo realizar la reserva");
        } finally {
            setReserving(false);
        }
    };

    if (loading && seats.length === 0) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <Header title="Asientos del Vehículo" showBackButton={false} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="blue" />
                    <Text style={styles.loadingText}>Cargando asientos...</Text>
                </View>
            </SafeAreaView>
        );
    }

    const availableSeats = seats.filter((s) => s.isAvailable).length;
    const occupiedSeats = seats.filter((s) => !s.isAvailable).length;

    return (
        <>
            <StatusBar
                backgroundColor={colors.white}
                barStyle="dark-content"
                translucent={false}
            />

            <Header
                title="Asientos del Vehículo"
                subtitle={`${availableSeats} disponibles • ${occupiedSeats} ocupados`}
                showBackButton={false}
                white={true}
            />

            <ScrollView
                style={styles.container}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={refresh} />
                }
            >
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Estado de los asientos</Text>
                    <View style={styles.legend}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendColor, styles.available]} />
                            <Text style={styles.legendText}>Disponible</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendColor, styles.occupied]} />
                            <Text style={styles.legendText}>Ocupado</Text>
                        </View>
                    </View>
                </View>

                <SeatsLayout
                    seats={seats}
                    selectedSeats={selectedSeats}
                    toggleSeatSelection={toggleSeatSelection}
                />

                <TouchableOpacity
                    style={[styles.reserveButton, reserving ? { opacity: 0.5 } : {}]}
                    onPress={handleReservation}
                    disabled={reserving}
                >
                    <Text style={styles.reserveButtonText}>
                        {reserving ? "Reservando..." : "Reservar"}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#fff" },
    container: { flex: 1, padding: 16 },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    loadingText: { marginTop: 8, fontSize: 16 },
    infoCard: {
        marginBottom: 16,
        padding: 12,
        backgroundColor: "#F3F2F5",
        borderRadius: 8,
    },
    infoTitle: { fontSize: 16, fontWeight: "bold", color: colors.gray },
    legend: { flexDirection: "row", marginTop: 8 },
    legendItem: { flexDirection: "row", alignItems: "center", marginRight: 16 },
    legendColor: {
        width: 16,
        height: 16,
        marginRight: 6,
        borderRadius: 10,
        borderColor: "black",
        borderWidth: 1,
    },
    available: { backgroundColor: "white" },
    occupied: { backgroundColor: "red" },
    legendText: { fontSize: 14, color: colors.gray },
    reserveButton: {
        marginTop: 20,
        padding: 14,
        backgroundColor: "blue",
        borderRadius: 8,
        alignItems: "center",
    },
    reserveButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});

export default ModelScreen;
