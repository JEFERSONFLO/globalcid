import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { InfoProps } from "../../types/Props";
import { SkeletonInfoVehicle } from "./Skeleton/SkeletonInfoVehicle";

export default function InfoVehicle({ driver, isLoading = false }: InfoProps) {
    if (isLoading) {
        return <SkeletonInfoVehicle isLoading />;
    }
    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name="car-sport" size={22} color="#000" />
                <Text style={styles.sectionTitle}>Vehículo</Text>
            </View>

            <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Marca</Text>
                    <Text style={styles.detailValue}>
                        {driver?.vehicles[0]?.brand || "---"}
                    </Text>
                </View>

                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Modelo</Text>
                    <Text style={styles.detailValue}>{driver?.vehicles[0]?.model}</Text>
                </View>

                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Año</Text>
                    <Text style={styles.detailValue}>
                        {driver?.vehicles[0]?.year || "---"}
                    </Text>
                </View>

                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Color</Text>
                    <View style={styles.colorContainer}>
                        <Text style={styles.detailValue}>{driver?.vehicles[0]?.color}</Text>
                    </View>
                </View>

                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Placa</Text>
                    <Text style={styles.detailValue}>{driver?.vehicles[0]?.plate}</Text>
                </View>

                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Tipo</Text>
                    <Text style={styles.detailValue}>{driver?.vehicles[0]?.type}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
        marginHorizontal: 20,
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        justifyContent: "space-between",
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: colors.text,
        marginLeft: 8,
        flex: 1,
    },
    viewPhotosButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
    viewPhotosText: {
        color: colors.info,
        marginRight: 4,
        fontSize: 14,
        fontWeight: "500",
    },
    detailGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    detailItem: {
        width: "48%",
        marginBottom: 16,
    },
    detailLabel: {
        fontSize: 12,
        color: colors.muted,
        marginBottom: 4,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: "500",
        color: colors.text,
    },
    colorContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    colorBox: {
        width: 35,
        height: 20,
        borderRadius: 4,
        marginRight: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
});

{
    /* <TouchableOpacity
                      style={styles.viewPhotosButton}
                      onPress={
                          () => router.push({
                              pathname: '/(tabs)/CarGallery',
                              params: { driver: JSON.stringify(driver) },
  
                          })
                      }
                  >
                      <Text style={styles.viewPhotosText}>Ver fotos</Text>
                      <Ionicons name="images" size={16} color="#1E90FF" />
                  </TouchableOpacity> */
}

/*
                <View style={styles.detailItem}>
    <Text style={styles.detailLabel}>SOAT</Text>
    <Text style={styles.detailValue}>Válido hasta {driver?.vehicles[0]?.soatValidUntil}</Text>
</View> */
