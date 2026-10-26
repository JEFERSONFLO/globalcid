import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

import { TripResponse } from "../interfaces/TripDetails.interface";
import { styles } from "../styles/styles";

interface RouteProps {
    currentTrip: TripResponse;
}

const Route = ({ currentTrip }: RouteProps) => {
    const mainRoute = currentTrip.reservations[0]?.route;

    if (!mainRoute) {
        return null; // No hay ruta que mostrar
    }

    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name="navigate" size={20} color={colors.primary} />
                <Text style={styles.sectionTitle}>Ruta del Viaje</Text>
            </View>

            <View style={styles.routeContainer}>
                {/* Origen */}
                <View style={styles.routePoint}>
                    <View style={[styles.pointMarker, styles.startMarker]} />
                    <View style={styles.pointDetails}>
                        <Text style={styles.pointLabel}>Recoger en</Text>
                        <Text style={styles.pointAddress}>{mainRoute.origin}</Text>
                    </View>
                </View>

                <View style={styles.routeDivider}>
                    <View style={styles.routeLine} />
                </View>

                {/* Destino */}
                <View style={styles.routePoint}>
                    <View style={[styles.pointMarker, styles.endMarker]} />
                    <View style={styles.pointDetails}>
                        <Text style={styles.pointLabel}>Destino</Text>
                        <Text style={styles.pointAddress}>{mainRoute.destination}</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default Route;
