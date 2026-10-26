import {
    FontAwesome5,
    Ionicons,
    MaterialCommunityIcons,
} from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

import { colors } from "@/theme/colors";
import { styles } from "../styles/styles";

type RideDetails = {
    vehicle: {
        seats: number;
        model?: string;
        plate?: string;
        color?: string;
    };
};

type Props = {
    rideDetails: RideDetails;
    rideCredits: number;
    waitingTime: string;
};

const RideInfo = ({ rideDetails, rideCredits, waitingTime }: Props) => {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Detalles del viaje</Text>

            <View style={styles.detailsGrid}>
                {/* Elemento para mostrar asientos disponibles */}
                <View style={styles.detailItem}>
                    <MaterialCommunityIcons
                        name="seat-passenger"
                        size={20}
                        color={colors.primary}
                    />
                    <Text style={styles.detailLabel}>Asientos</Text>
                    <Text style={styles.detailValue}>{rideDetails.vehicle.seats}</Text>
                </View>

                {/* Elemento para mostrar créditos gastados */}
                <View style={styles.detailItem}>
                    <FontAwesome5 name="coins" size={20} color={colors.primary} />
                    <Text style={styles.detailLabel}>Créditos</Text>
                    <Text style={styles.detailValue}>{rideCredits} créditos</Text>
                </View>

                {/* Elemento para mostrar tiempo de espera */}
                <View style={[styles.detailItem, styles.fullWidthItem]}>
                    <Ionicons name="time-outline" size={20} color={colors.primary} />
                    <Text style={styles.detailLabel}>Tiempo de espera</Text>
                    <Text style={styles.detailValue}>{waitingTime}</Text>
                </View>
            </View>
        </View>
    );
};

export default RideInfo;
