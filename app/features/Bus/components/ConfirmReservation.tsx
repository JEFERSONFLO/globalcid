import Header from "@/components/Header";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type Bus = {
    id: string;
    type: string;
    departure: string;
    arrival: string;
    price: string;
    seats: number;
};

type Company = {
    id: string;
    name: string;
};

type ConfirmReservationProps = {
    selectedCompany: Company;
    selectedBus: Bus;
    handleBack: () => void;
    handleReservation: () => void;
};
const ConfirmReservation = ({ selectedCompany,
    selectedBus,
    handleBack,
    handleReservation }: ConfirmReservationProps) => {
    return (
        <View>
            <View style={styles.headerWithBack}>
                <TouchableOpacity onPress={handleBack}>
                    <MaterialIcons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.companyTitle}>Confirmar reserva</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.reservationSummary}>
                <Text style={styles.summaryTitle}>Detalles de tu viaje:</Text>

                <View style={styles.summaryRow}>
                    <MaterialIcons name="business" size={20} color="#555" />
                    <Text style={styles.summaryText}>{selectedCompany.name}</Text>
                </View>

                <View style={styles.summaryRow}>
                    <MaterialIcons name="directions-bus" size={20} color="#555" />
                    <Text style={styles.summaryText}>
                        Bus #{selectedBus.id} - {selectedBus.type}
                    </Text>
                </View>

                <View style={styles.summaryRow}>
                    <MaterialIcons name="schedule" size={20} color="#555" />
                    <Text style={styles.summaryText}>
                        Salida: {selectedBus.departure} | Llegada:{" "}
                        {selectedBus.arrival}
                    </Text>
                </View>

                <View style={styles.summaryRow}>
                    <MaterialIcons name="attach-money" size={20} color="#555" />
                    <Text style={styles.summaryText}>
                        Precio: {selectedBus.price}
                    </Text>
                </View>

                <View style={styles.summaryRow}>
                    <MaterialIcons name="event-seat" size={20} color="#555" />
                    <Text style={styles.summaryText}>
                        Asientos disponibles: {selectedBus.seats}
                    </Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.reserveButton}
                onPress={handleReservation}
            >
                <Text style={styles.reserveButtonText}>Confirmar Reserva</Text>
            </TouchableOpacity>
        </View>
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    containerEmpresa: {
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 20,
        textAlign: "center",
        color: "#333",
    },
    subtitle: {
        fontSize: 16,
        color: "#666",
        marginBottom: 10,
    },
    companyCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
        marginBottom: 10,
        backgroundColor: "#f8f8f8",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#eee",
    },
    companyLogo: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 15,
    },
    companyInfo: {
        flex: 1,
    },
    companyName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 5,
    },
    ratingText: {
        fontSize: 14,
        color: "#666",
        marginLeft: 5,
    },
    headerWithBack: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    companyTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
    },
    busCard: {
        padding: 15,
        marginBottom: 10,
        backgroundColor: "#f8f8f8",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#eee",
    },
    busInfo: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    busType: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
    },
    busId: {
        fontSize: 14,
        color: "#666",
    },
    scheduleContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
        paddingHorizontal: 20,
    },
    timeText: {
        fontSize: 16,
        color: "#333",
    },
    priceContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    priceText: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#2e86de",
    },
    seatsText: {
        fontSize: 14,
        color: "#666",
    },
    reservationSummary: {
        padding: 20,
        backgroundColor: "#f8f8f8",
        borderRadius: 10,
        marginBottom: 20,
    },
    summaryTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 15,
        color: "#333",
    },
    summaryRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    summaryText: {
        fontSize: 16,
        color: "#555",
        marginLeft: 10,
    },
    reserveButton: {
        backgroundColor: "#2e86de",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
    },
    reserveButtonText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
});

export default ConfirmReservation