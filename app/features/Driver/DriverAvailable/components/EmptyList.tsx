import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { styles } from "../styles/availableDrivers.styles";

export default function EmptyList() {
    return (
        <View style={styles.emptyContainer}>
            <Ionicons name="car-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No se encontraron conductores</Text>
        </View>
    );
}
