import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  View
} from "react-native";
import { styles } from "../styles/styles";

type Props = {
  driver: any;
  vehicle: any;
  rideStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "DENIED";
  onContactDriver: () => void;
  onCancelRide: () => void;
};

const DriverInfo = ({
  driver,
  vehicle,
  rideStatus,
  onContactDriver,
  onCancelRide,
}: Props) => {
  const getStatusColor = () => {
    switch (rideStatus) {
      case "ACCEPTED":
        return colors.success;
      case "REJECTED":
      case "DENIED":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  const getStatusText = () => {
    switch (rideStatus) {
      case "ACCEPTED":
        return "Aceptado";
      case "REJECTED":
        return "Rechazado";
      case "DENIED":
        return "Tiempo agotado";
      default:
        return "En espera";
    }
  };

  return (
    <View style={styles.driverSection}>
      <View style={styles.containerStado}>
        <Text style={styles.sectionTitle}>{rideStatus === "PENDING" ? "Esperando" : "Estado de reserva"}</Text>
        <View
          style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}
        >
          <Text style={styles.statusText}>{getStatusText()}</Text>
          {rideStatus === "PENDING" && (
            <ActivityIndicator color={colors.white} style={{ marginLeft: 8 }} />
          )}
        </View>
      </View>

      {/* Información del conductor */}
      <View style={styles.driverProfile}>
        <Image
          source={{
            uri: driver?.avatar || "https://via.placeholder.com/150",
          }}
          style={styles.driverAvatar}
        />
        <View style={styles.driverInfo}>
          <Text style={styles.driverName}>{driver?.alias}</Text>
          <View style={styles.driverMeta}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color={colors.warning} />
              <Text style={styles.ratingText}>
                {driver?.driverScore?.currentScore || "N/A"}
              </Text>
            </View>
            <Text style={styles.vehicleText}>
              {vehicle?.model} • {vehicle?.plate}
            </Text>
          </View>
        </View>
      </View>

      {/* Botones de acción */}
      {/*  <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancelRide}>
          <Text style={styles.cancelButtonText}>Cancelar viaje</Text>
        </TouchableOpacity>
      </View> */}
    </View>
  );
};

export default DriverInfo;
