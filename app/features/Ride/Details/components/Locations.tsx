// Locations.tsx
import React from "react";
import { Text, View } from "react-native";
import { styles } from "../styles/styles";

type Props = {
    origin: string;
    destination: string;
};

const Locations = ({ origin, destination }: Props) => {
    return (
        <View style={styles.locationsSection}>
            <View style={styles.locationItem}>
                <View style={[styles.locationMarker, styles.pickupMarker]} />
                <View style={styles.locationTextContainer}>
                    <Text style={styles.locationLabel}>Punto de inicio</Text>
                    <Text style={styles.locationAddress}>{origin}</Text>
                </View>
            </View>

            <View style={styles.locationDivider} />

            <View style={styles.locationItem}>
                <View style={[styles.locationMarker, styles.destinationMarker]} />
                <View style={styles.locationTextContainer}>
                    <Text style={styles.locationLabel}>Punto final </Text>
                    <Text style={styles.locationAddress}>{destination}</Text>
                </View>
            </View>
        </View>
    );
};

export default Locations;
