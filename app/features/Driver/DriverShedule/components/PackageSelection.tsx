import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Package } from "lucide-react-native";
import { colors } from "@/theme/colors";

type Props = {
  driver: any;
  selectedPackage: boolean;
  onToggle: () => void;
};

export default function PackageSelection({
  driver,
  selectedPackage,
  onToggle,
}: Props) {
  if (!driver?.bus?.allowPackages) return null;

  const handlePress = () => {
    if (!driver?.bus?.allowPackages) {
      return Alert.alert(
        "Paquete no disponible",
        "Este vehículo no permite transporte de paquetes."
      );
    }
    onToggle();
  };

  return (
    <View style={styles.packageSection}>
      <Text style={styles.sectionTitle}>¿Llevas un paquete?</Text>
      <TouchableOpacity
        style={[
          styles.packageButton,
          selectedPackage && styles.packageButtonSelected,
          !driver?.bus?.allowPackages && styles.packageButtonDisabled,
        ]}
        onPress={handlePress}
        disabled={!driver?.bus?.allowPackages}
      >
        <View style={styles.packageContent}>
          <Package
            size={32}
            color={selectedPackage ? colors.white : colors.primary}
          />
          <View style={styles.packageTextContainer}>
            <Text
              style={[
                styles.packageButtonText,
                selectedPackage && styles.packageButtonTextSelected,
              ]}
            >
              {selectedPackage ? "Paquete seleccionado" : "Agregar paquete"}
            </Text>
            {driver?.bus?.allowPackages ? (
              <Text style={styles.packageDetails}>
                Tamaño: {driver.bus.maxSize} • Peso: {driver.bus.maxWeight}kg
                max
              </Text>
            ) : (
              <Text style={styles.packageDisabledText}>
                No disponible para este vehículo
              </Text>
            )}
          </View>
        </View>
        <View
          style={[
            styles.packageCheckbox,
            selectedPackage && styles.packageCheckboxSelected,
          ]}
        >
          {selectedPackage && (
            <Ionicons name="checkmark" size={20} color={colors.white} />
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  packageSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 20,
    textAlign: "center",
  },
  packageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderWidth: 2,
    borderColor: colors.primary + "40",
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  packageButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  packageButtonDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    opacity: 0.6,
  },
  packageContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  packageTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  packageButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  packageButtonTextSelected: {
    color: colors.white,
  },
  packageDetails: {
    fontSize: 12,
    color: colors.text + "80",
    marginTop: 2,
  },
  packageDisabledText: {
    fontSize: 12,
    color: colors.text + "60",
    marginTop: 2,
    fontStyle: "italic",
  },
  packageCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  packageCheckboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
