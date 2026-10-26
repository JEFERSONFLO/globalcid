// components/cards/VehicleInfo.tsx
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

// Mock de datos del vehículo (JSON interno)
const vehicleData = {
  brand: "Toyota",
  model: "Corolla",
  availableSeats: 2,
  totalSeats: 4,
  plate: "ABC-123",
};
interface VehicleInfoProps {
  availableSeats?: string;
  totalSeats?: string;
}

const VehicleInfo: React.FC<VehicleInfoProps> = ({
  availableSeats,
  totalSeats = 4,
}) => {
  const { brand, model, plate } = vehicleData;

  return (
    <View style={styles.vehicleInfoCard}>
      <View style={styles.vehicleInfoContent}>
        {/* Icono con estilo consistente */}
        <View style={styles.iconContainer}>
          <Ionicons name="car" size={22} color={colors.primary} />
        </View>

        <View style={styles.vehicleDetails}>
          {/* Marca, modelo y placa */}
          <View style={styles.modelRow}>
            <Text style={styles.vehicleModel}>
              {brand} {model}
            </Text>
            <Text style={styles.plateText}>{plate}</Text>
          </View>

          {/* Información de asientos */}
          <View style={styles.seatsRow}>
            <Ionicons name="people-outline" size={16} color={colors.muted} />
            <Text style={styles.vehicleSeats}>
              {availableSeats}/{totalSeats} asientos disponibles
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  vehicleInfoCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 15,
  },
  vehicleInfoContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.light,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  vehicleDetails: {
    flex: 1,
  },
  modelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  vehicleModel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  plateText: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "500",
  },
  seatsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  vehicleSeats: {
    fontSize: 14,
    color: colors.muted,
    marginLeft: 6,
  },
});

export default VehicleInfo;
