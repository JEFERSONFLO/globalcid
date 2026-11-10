import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Alert, Linking, Text, TouchableOpacity, View } from "react-native";
import { TripResponse } from "../interfaces/TripDetails.interface";
import { styles } from "../styles/styles";

interface TripInfoProps {
  currentTrip: TripResponse;
}

const capitalize = (text: string) => {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

const TripInfo = ({ currentTrip }: TripInfoProps) => {
  const mainVehicle = currentTrip.driver.vehicles[0];

  const handlePickupPassenger = async () => {
    try {
      const originLat = currentTrip.reservations[0].route.originLat;
      const originLng = currentTrip.reservations[0].route.originLng;
      const destinationLat = currentTrip.reservations[0].route.destinationLat;
      const destinationLng = currentTrip.reservations[0].route.destinationLng;

      Alert.alert(
        "Ruta hacia el destino",
        "Se abrirá Google Maps mostrando la ruta desde el punto de partida hasta el destino del viaje",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Abrir",
            onPress: () => {
              const url = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destinationLat},${destinationLng}&travelmode=driving`;

              Linking.openURL(url).catch((err) =>
                console.error("Error al abrir Google Maps:", err)
              );
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error al obtener ubicación:", error);
      Alert.alert("Error", "No se pudo obtener la ubicación del viaje");
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name="information-circle" size={22} color={colors.primary} />
        <Text style={styles.sectionTitle}>Detalles del Viaje</Text>
      </View>

      <View style={styles.infoGrid}>
        {/* Asientos */}
        <View style={styles.infoItem}>
          <View
            style={[
              styles.infoIconContainer,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Ionicons name="people" size={20} color={colors.primary} />
          </View>
          <Text style={styles.infoValue}>
            {currentTrip.occupiedSeats}/{currentTrip.totalSeats}
          </Text>
          <Text style={styles.infoLabel}>Asientos</Text>
        </View>

        {/* Suma de tarifas de las reservas aceptadas; no implica pago confirmado */}
        <View style={styles.infoItem}>
          <View
            style={[
              styles.infoIconContainer,
              { backgroundColor: colors.success + "20" },
            ]}
          >
            <Ionicons name="cash" size={20} color={colors.success} />
          </View>
          <Text style={[styles.infoValue, { color: colors.success }]}>
            S/ {Number(currentTrip.totalTripCredits ?? 0).toFixed(2)}
          </Text>
          <Text style={styles.infoLabel}>Tarifa total</Text>
        </View>

        {/* Vehículo */}
        <View style={styles.infoItem}>
          <View
            style={[
              styles.infoIconContainer,
              { backgroundColor: colors.dark + "20" },
            ]}
          >
            <Ionicons name="car" size={20} color={colors.dark} />
          </View>
          <Text style={[styles.infoValue, { color: colors.dark }]}>
            {mainVehicle
              ? `${capitalize(mainVehicle.brand)} ${capitalize(
                  mainVehicle.model
                )}`
              : "Vehículo no asignado"}
          </Text>
          <Text style={styles.infoLabel}>Vehículo</Text>
        </View>

        {/* Mapa */}
        <TouchableOpacity
          onPress={handlePickupPassenger}
          style={styles.infoItem}
        >
          <View
            style={[
              styles.infoIconContainer,
              { backgroundColor: colors.dark + "20" },
            ]}
          >
            <Ionicons name="map" size={20} color={colors.driver} />
          </View>
          <Text style={[styles.infoValue, { color: colors.dark }]}>
            Ver ruta
          </Text>
          <Text style={styles.infoLabel}>Mapa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TripInfo;
