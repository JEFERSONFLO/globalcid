import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDriverReservation, useSeatsDriver } from "../hook/useDriver";
import { VehicleSeatLayout } from "../Layout/Vehicle/VehicleSeatLayout";

export default function SeatSelectionScreen() {
  const { driverId, idRoute, driverData, busAvailabilityId } =
    useLocalSearchParams();
  const driver = driverData ? JSON.parse(driverData as string) : null;

  const {
    data: busDriver,
  } = useSeatsDriver(driverId as string);

  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [isReserving, setIsReserving] = useState(false); // Estado para el loading
  const idempotencyKey = useRef<string | undefined>(undefined);
  const reservationId = useRef<string | undefined>(undefined);
  const [checkoutRecovery, setCheckoutRecovery] = useState<{
    checkoutUrl: string;
    reservationId: string;
  }>();

  const handleSeatSelection = useCallback((seatIds: string[]) => {
    setSelectedSeatIds(seatIds);
    idempotencyKey.current = undefined;
    reservationId.current = undefined;
    setCheckoutRecovery(undefined);
  }, []);

  const { mutate: reserveDriver } = useDriverReservation();

  const openCheckout = async (checkout: {
    checkoutUrl: string;
    reservationId: string;
  }) => {
    setIsReserving(true);
    try {
      await Linking.openURL(checkout.checkoutUrl);
    } catch (error) {
      console.error("No se pudo abrir la URL:", error);
      Alert.alert(
        "No se pudo abrir el pago",
        "La reserva sigue pendiente. Puedes intentar abrir el mismo pago nuevamente.",
        [
          { text: "Cerrar", style: "cancel" },
          { text: "Reintentar", onPress: () => void openCheckout(checkout) },
        ]
      );
    } finally {
      setIsReserving(false);
    }
  };

  const handleSendPackage = () => {
    router.push({
      pathname: "/Shedule/driver/package-selection",
      params: {
        driverId,
        driverData: JSON.stringify(driver),
        busId: driverId as string,
        idRoute: idRoute as string,
        busAvailabilityId: busAvailabilityId as string,
      },
    });
  };

  const handleReserve = () => {
    if (checkoutRecovery) {
      void openCheckout(checkoutRecovery);
      return;
    }
    if (selectedSeatIds.length === 0) {
      return Alert.alert(
        "Sin asientos",
        "Por favor selecciona al menos un asiento."
      );
    }

    // Activar el estado de carga
    setIsReserving(true);

    // Datos que se envían al backend
    idempotencyKey.current ??=
      `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const payload = {
      busId: driverId as string,
      idRoute: idRoute as string,
      seatIds: selectedSeatIds.join(","), // El backend espera un string
      busAvailabilityId: busAvailabilityId as string,
      idempotencyKey: idempotencyKey.current,
    };

    console.log("Enviando reserva:", payload);

    reserveDriver(payload, {
      onSuccess: (data) => {
        console.log("Reservation successful:", data);
        setIsReserving(false); // Desactivar loading
        reservationId.current = data?.reservationId;

        // Si hay URL de checkout, abrirla
        if (data?.checkoutUrl && data.reservationId) {
          const checkout = {
            checkoutUrl: data.checkoutUrl,
            reservationId: data.reservationId,
          };
          setCheckoutRecovery(checkout);
          void openCheckout(checkout);
        } else {
          Alert.alert(
            "No se pudo iniciar el pago",
            "La reserva sigue pendiente. Inténtalo nuevamente para recuperar el mismo pago."
          );
        }
      },
      onError: (error: any) => {
        console.error("Reservation failed:", error);
        setIsReserving(false); // Desactivar loading en caso de error
        Alert.alert(
          "❌ Error",
          "No se pudo completar la reserva. Inténtalo de nuevo."
        );
      },
    });
  };

  return (
    <View style={styles.container}>
      <Header title="Seleccionar Asientos" white />

      <View style={styles.content}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >
          {selectedSeatIds.length > 0 && (
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedInfoText}>
                Asientos seleccionados: {selectedSeatIds.length}
              </Text>
            </View>
          )}

          {/* Botón para enviar paquetes */}
          {driver?.bus?.allowPackages && (
            <View style={styles.packageSection}>
              <Text style={styles.sectionTitle}>
                ¿Necesitas enviar un paquete?
              </Text>
              <Text style={styles.sectionSubtitle}>
                Puedes enviar paquetes sin reservar asientos
              </Text>
              <TouchableOpacity
                style={styles.packageButton}
                onPress={handleSendPackage}
              >
                <Text style={styles.packageButtonText}>
                  Enviar paquete o encomienda
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.seatsSection}>
            <Text style={styles.sectionTitle}>Selecciona tus asientos</Text>

            {busDriver && (
              <VehicleSeatLayout
                typeVehicle={driver?.bus?.typeVehicle}
                busDriver={busDriver}
                onSeatSelect={handleSeatSelection}
              />
            )}

            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, styles.legendAvailable]} />
                <Text style={styles.legendText}>Disponible</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, styles.legendSelected]} />
                <Text style={styles.legendText}>Seleccionado</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, styles.legendUnavailable]} />
                <Text style={styles.legendText}>Ocupado</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.reserveButton,
              selectedSeatIds.length === 0 && styles.reserveButtonDisabled,
              isReserving && styles.reserveButtonLoading, // Estilo adicional para estado loading
            ]}
            onPress={handleReserve}
            disabled={selectedSeatIds.length === 0 || isReserving} // Deshabilitar durante loading
          >
            {isReserving ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.white} />
                <Text style={styles.reserveButtonText}>Procesando...</Text>
              </View>
            ) : (
              <Text style={styles.reserveButtonText}>
                {checkoutRecovery
                  ? "Reintentar pago"
                  : `Reservar ${selectedSeatIds.length} asiento(s)`}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 100, // Espacio extra para el footer
  },
  selectedInfo: {
    backgroundColor: colors.primary + "15",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  selectedInfoText: {
    color: colors.primary,
    fontWeight: "600",
    textAlign: "center",
  },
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
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.text + "80",
    marginBottom: 16,
  },
  packageButton: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  packageButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  seatsSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    minHeight: 400,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    flexWrap: "wrap",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginVertical: 4,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendAvailable: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  legendSelected: {
    backgroundColor: colors.primary,
  },
  legendUnavailable: {
    backgroundColor: "#ff4d4d",
    borderWidth: 2,
    borderColor: "#b30000",
  },
  legendText: {
    fontSize: 12,
    color: colors.text,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  reserveButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  reserveButtonDisabled: {
    backgroundColor: colors.gray,
    opacity: 0.5,
  },
  reserveButtonLoading: {
    opacity: 0.7,
  },
  reserveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
