import { useDriver } from "@/features/Driver/detailsDriver/hooks/useDriver";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Linking,
  StatusBar,
  Text,
  View,
} from "react-native";

import { colors } from "@/theme/colors";
import { api } from "@/services/axiosInstance";
import { getToken } from "@/services/asyncStorageService";
import DriverInfo from "../components/DriverInfo";
import { useStatusReservation } from "../hooks/useStatusReservation";
import { styles } from "../styles/styles";

type RideStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "DENIED";
export default function RideDetailsScreen() {
  const {
    driver: driverId,
    route,
    origin,
    destination,
    seats,
    vehicleId,
    credits,
    reservationTime,
    reservationId,
    expiresAt,
  } = useLocalSearchParams();

  const { driver, loading, errorMessage } = useDriver(driverId as string);
  const parsedDriver = driver;
  const id = typeof reservationId === "string" ? reservationId : undefined;
  const { status, tripId } = useStatusReservation(id);
  const [serverStatus, setServerStatus] = useState<RideStatus>("PENDING");
  const [serverTripId, setServerTripId] = useState<string | null>(null);
  const deadline = typeof expiresAt === "string" ? Date.parse(expiresAt) : NaN;
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Number.isFinite(deadline) ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : 30
  );

  useEffect(() => {
    if (!Number.isFinite(deadline)) return;
    const refreshCountdown = () => setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    refreshCountdown();
    const interval = setInterval(refreshCountdown, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const loadStatus = async () => {
      try {
        const token = await getToken();
        const response = await api.get(`/reservations/${id}/status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!active) return;
        setServerStatus(response.data.status);
        setServerTripId(response.data.tripId ?? null);
      } catch (error) {
        console.warn("No se pudo comprobar el estado de la reserva", error);
      }
    };
    void loadStatus();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void loadStatus();
    });
    // Al terminar la cuenta atrás, el servidor tiene unos segundos para
    // ejecutar la expiración y persistirla. Verificamos sin hacer polling continuo.
    const check = Number.isFinite(deadline)
      ? setTimeout(() => void loadStatus(), Math.max(0, deadline - Date.now()) + 3_000)
      : undefined;
    return () => {
      active = false;
      sub.remove();
      if (check) clearTimeout(check);
    };
  }, [id, deadline]);

  const rideStatus: RideStatus = (status as RideStatus) || serverStatus;
  const acceptedTripId = tripId ?? serverTripId;

  const vehicle =
    parsedDriver?.vehicles.find((v) => v.id === vehicleId) ||
    parsedDriver?.vehicles[0];

  const handleContactDriver = () => {
    const phoneNumber = parsedDriver?.user.account.phone;
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`).catch((err) =>
        console.error("No se pudo abrir la app de teléfono", err)
      );
    }
  };

  const handleCancelRide = () => {
    router.back();
  };

  useEffect(() => {
    if (rideStatus === "ACCEPTED" && acceptedTripId) {
      router.replace({
        pathname: "/passenger/panel/ride/ActiveRide",
        params: {
          tripId: acceptedTripId,
          driverId,
          route,
          origin,
          destination,
          vehicleId,
        },
      });
    }
  }, [rideStatus, acceptedTripId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando viaje...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar
        backgroundColor={colors.light}
        barStyle="dark-content"
        translucent={false}
      />
      <View style={styles.container}>
        <View style={styles.content}>
          {rideStatus === "PENDING" && (
            <Text style={{ textAlign: "center", color: colors.primary, fontWeight: "700", marginBottom: 12 }}>
              {remainingSeconds > 0
                ? `Esperando respuesta del conductor: ${remainingSeconds} s`
                : "Comprobando si el conductor respondió a tiempo…"}
            </Text>
          )}
          <DriverInfo
            driver={parsedDriver}
            vehicle={vehicle}
            rideStatus={rideStatus}
            onContactDriver={handleContactDriver}
            onCancelRide={handleCancelRide}
          />
        </View>
      </View>
    </>
  );
}
