import Header from "@/components/Header";
import { useDriver } from "@/features/Driver/DriverShedule/hook/useDriver";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BusesResponse } from "../types/Driver.type";

export default function DriverReservationsScreen() {
  const { id, date, company, origin, destination } = useLocalSearchParams();
  const router = useRouter();
  const {
    data: drivers,
    isLoading,
    isError,
    refetch,
  } = useDriver(
    {
      id: company as string,
      date: date as string,
      idRoute: id as string,
    },
    !!id && !!date
  );

  const handleCardPress = (driver: BusesResponse) => {
    router.push({
      pathname: "/Shedule/driver/seat/SeatDriver",
      params: {
        driverId: driver.bus.id,
        driverData: JSON.stringify(driver),
        date: date as string,
        departureTime: driver.departureTime,
        origin,
        destination,
        busAvailabilityId: driver.id,
        idRoute: id as string,
      },
    });
  };

  return (
    <View style={styles.container}>
      <Header title="Reservar Vehículo" white={true} />
      <ScrollView style={styles.scrollView}>
        {Array.isArray(drivers) && drivers.length > 0 ? (
          drivers.map((driver) => (
            <TouchableOpacity
              key={driver.id}
              style={styles.vehicleCard}
              onPress={() => handleCardPress(driver)}
              activeOpacity={0.7}
            >
              {/* Sección superior con información principal */}
              <View style={styles.headerSection}>
                <View style={styles.vehicleMainSection}>
                  <View style={styles.vehicleIcon}>
                    <Ionicons
                      name="car-sport"
                      size={28}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.vehicleInfo}>
                    <Text style={styles.vehicleBrandModel}>
                      {driver.bus?.name ?? "Sin nombre"}{" "}
                      {driver.bus?.model ?? ""}
                    </Text>
                    <Text style={styles.vehiclePlate}>
                      {driver.bus?.plate ?? "—"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Hora de salida */}
              <View style={styles.departureTimeSection}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.departureTimeText}>
                  Hora de salida: {driver.departureTime ?? "—"}
                </Text>
              </View>

              {/* Especificaciones */}
              <View style={styles.specsGrid}>
                <View style={styles.specItem}>
                  <Text style={styles.specValue}>
                    {driver.bus?.seatsTotal ?? 0} asientos
                  </Text>
                  <Text style={styles.specLabel}>Capacidad</Text>
                </View>

                <View style={styles.specItem}>
                  <Text style={styles.specValue}>{driver.bus.type ?? "—"}</Text>
                  <Text style={styles.specLabel}>Tipo</Text>
                </View>

                <View style={styles.specItem}>
                  <Text
                    style={[
                      styles.specValue,
                      {
                        color: driver.bus?.allowPackages
                          ? colors.success
                          : colors.danger,
                      },
                    ]}
                  >
                    {driver.bus?.allowPackages ? "Sí" : "No"}
                  </Text>
                  <Text style={styles.specLabel}>Permite paquetes</Text>
                </View>

                {driver.bus?.allowPackages && (
                  <>
                    <View style={styles.specItem}>
                      <Text style={styles.specValue}>
                        {driver.bus?.maxSize ?? "—"}
                      </Text>
                      <Text style={styles.specLabel}>Tamaño máx.</Text>
                    </View>

                    <View style={styles.specItem}>
                      <Text style={styles.specValue}>
                        {driver.bus?.maxWeight
                          ? `${driver.bus.maxWeight} kg`
                          : "—"}
                      </Text>
                      <Text style={styles.specLabel}>Peso máx.</Text>
                    </View>
                  </>
                )}

                <View style={styles.specItem}>
                  <Text style={styles.price}>
                    {driver.price ? `$${driver.price.toFixed(2)}` : "—"}
                  </Text>
                  <Text style={styles.priceLabel}>por asiento</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Text
            style={{ textAlign: "center", marginTop: 20, color: colors.muted }}
          >
            {isLoading
              ? "Cargando vehículos..."
              : "No hay vehículos disponibles"}
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  vehicleCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.border + "20",
    marginBottom: 16,
  },
  headerSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  vehicleMainSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  vehicleIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleBrandModel: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  vehiclePlate: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "500",
  },
  priceContainer: {
    alignItems: "flex-end",
    marginLeft: 12,
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: 2,
  },
  priceLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "500",
  },
  departureTimeSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary + "10",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
    gap: 6,
  },
  departureTimeText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "500",
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  specItem: {
    width: "50%",
    padding: 6,
    marginBottom: 8,
  },
  specValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 2,
  },
  specLabel: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: "500",
  },
});
