import { useDriver } from "@/features/Driver/detailsDriver/hooks/useDriver";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Linking,
  StatusBar,
  Text,
  View,
} from "react-native";

import { colors } from "@/theme/colors";
import DriverInfo from "../components/DriverInfo";
import { useStatusReservation } from "../hooks/useStatusReservation";
import { styles } from "../styles/styles";

type RideStatus = "PENDING" | "ACCEPTED" | "REJECTED";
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
  } = useLocalSearchParams();

  const { driver, loading, errorMessage } = useDriver(driverId as string);
  const parsedDriver = driver;
  const { status, tripId } = useStatusReservation();

  const rideStatus: RideStatus = (status as RideStatus) || "PENDING";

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
    if (rideStatus === "ACCEPTED" && tripId) {
      router.replace({
        pathname: "/passenger/panel/ride/ActiveRide",
        params: {
          tripId,
          driverId,
          route,
          origin,
          destination,
          vehicleId,
        },
      });
    }
  }, [rideStatus, tripId]);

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
