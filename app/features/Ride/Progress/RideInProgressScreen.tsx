import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type RideStage = "waiting" | "onTrip" | "completed" | "cancelled";

export default function RideInProgressScreen() {
    const [rideStage, setRideStage] = useState<RideStage>("waiting");

    const rideDetails = {
        driver: {
            name: "Test Test",
            avatar: "https://randomuser.me/api/portraits/men/2.jpg",
            phone: "+51 987 654 321",
            rating: 4.7,
        },
        vehicle: {
            model: "Toyota Hilux",
            plate: "XYZ-789",
            color: "Azul",
        },
        pickup: "Cusco",
        destination: "Puno",
    };

    const getStageText = () => {
        switch (rideStage) {
            case "waiting":
                return "Esperando recogida";
            case "onTrip":
                return "En viaje";
            case "completed":
                return "Viaje completado";
            case "cancelled":
                return "Viaje cancelado";
        }
    };

    const getStageColor = () => {
        switch (rideStage) {
            case "waiting":
                return "#FF9800"; // Naranja
            case "onTrip":
                return "#2196F3"; // Azul
            case "completed":
                return "#4CAF50"; // Verde
            case "cancelled":
                return "#F44336"; // Rojo
        }
    };

    return (
        <ScrollView style={styles.container}>
            {/* Encabezado */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Viaje en curso</Text>
            </View>

            {/* Estado del viaje */}
            <View style={styles.statusContainer}>
                <View style={[styles.statusBadge, { backgroundColor: getStageColor() }]}>
                    <Text style={styles.statusText}>{getStageText()}</Text>
                </View>
            </View>

            {/* Info del conductor */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Conductor</Text>
                <View style={styles.driverProfile}>
                    <Image source={{ uri: rideDetails.driver.avatar }} style={styles.avatar} />
                    <View style={styles.driverInfo}>
                        <Text style={styles.driverName}>{rideDetails.driver.name}</Text>
                        <View style={styles.rating}>
                            <Ionicons name="star" size={16} color="#FFD700" />
                            <Text style={styles.ratingText}>{rideDetails.driver.rating}</Text>
                        </View>
                        <Text style={styles.vehicleText}>
                            {rideDetails.vehicle.model} • {rideDetails.vehicle.plate}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Detalles del viaje */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Ruta</Text>
                <View style={styles.locations}>
                    <View style={styles.locationItem}>
                        <MaterialCommunityIcons name="map-marker" size={20} color="#4CAF50" />
                        <Text style={styles.locationText}>{rideDetails.pickup}</Text>
                    </View>
                    <View style={styles.locationDivider} />
                    <View style={styles.locationItem}>
                        <MaterialCommunityIcons name="flag-checkered" size={20} color="#F44336" />
                        <Text style={styles.locationText}>{rideDetails.destination}</Text>
                    </View>
                </View>
            </View>

            {/* Acciones */}
            <View style={styles.footer}>
                {rideStage !== "completed" && rideStage !== "cancelled" && (
                    <>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => setRideStage("onTrip")}
                        >
                            <Ionicons name="car-outline" size={20} color="#000" />
                            <Text style={styles.actionText}>Iniciar viaje</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, { borderColor: "#F44336", borderWidth: 1 }]}
                            onPress={() => setRideStage("cancelled")}
                        >
                            <Text style={[styles.actionText, { color: "#F44336" }]}>
                                Cancelar viaje
                            </Text>
                        </TouchableOpacity>
                    </>
                )}

                {rideStage === "onTrip" && (
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: "#4CAF50" }]}
                        onPress={() => setRideStage("completed")}
                    >
                        <Text style={[styles.actionText, { color: "#fff" }]}>
                            Finalizar viaje
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f8f8f8" },
    header: {
        backgroundColor: "#000",
        padding: 20,
        paddingTop: 40,
        flexDirection: "row",
        alignItems: "center",
    },
    headerTitle: { color: "#fff", fontSize: 20, fontWeight: "700", marginLeft: 16 },
    backButton: { padding: 4 },
    statusContainer: { alignItems: "center", marginVertical: 20 },
    statusBadge: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    statusText: { color: "#fff", fontWeight: "600", fontSize: 16 },
    section: { marginHorizontal: 20, marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: "700", color: "#000", marginBottom: 16 },
    driverProfile: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
    },
    avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
    driverInfo: { flex: 1 },
    driverName: { fontSize: 18, fontWeight: "600", color: "#000" },
    rating: { flexDirection: "row", alignItems: "center", marginTop: 4 },
    ratingText: { marginLeft: 4, fontSize: 14, color: "#666" },
    vehicleText: { marginTop: 4, fontSize: 14, color: "#666" },
    locations: { backgroundColor: "#fff", borderRadius: 12, padding: 16 },
    locationItem: { flexDirection: "row", alignItems: "center" },
    locationText: { marginLeft: 8, fontSize: 16, color: "#000" },
    locationDivider: {
        height: 1,
        backgroundColor: "#eee",
        marginVertical: 12,
        marginLeft: 8,
    },
    footer: { padding: 20 },
    actionButton: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    actionText: { fontSize: 16, fontWeight: "600", marginLeft: 8, color: "#000" },
});
