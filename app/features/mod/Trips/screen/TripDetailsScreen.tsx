import { TripcompletedService } from "@/features/passenger/panel/ride/service/tripdetails.service";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCurrentTrip } from "../../dashboard/hooks/useCurrentTrip";
import Acctions from "../components/Acctions";
import Header from "../components/Header";
import Modals from "../components/Modal";
import Passenger from "../components/Passenger";
import Route from "../components/Route";
import TripInfo from "../components/TripInfo";
import { useRunTripDriver } from "../hooks/useRuptrip";
import { useTripDetails } from "../hooks/useTripDetails";
import { PickedPassengerService } from "../services/Pickedup.service";
import { TripDetailsService } from "../services/TripDetails.service";
import { PickUpPassengerService } from "../services/pickuppassenger.service";
import { styles } from "../styles/styles";

const statusMap: Record<string, string> = {
  WAITING: "En espera",
  ON_ROUTE: "En curso",
  FINISHED: "Completado",
  CANCELED: "Cancelado",
};

const TripDetailsScreen = () => {
  const { id } = useLocalSearchParams();
  const tripId = String(id);
  const navigation = useNavigation();

  const { tripData, refresh } = useTripDetails({ TripId: tripId });
  const { runTrip } = useRunTripDriver();
  const { refetch: refetchCurrentTrip } = useCurrentTrip();

  const [selectedPassenger, setSelectedPassenger] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  /* =======================
     HELPER ÚNICO DE MAPS
  ======================== */
  const openMapsRoute = async (
    destLat: number,
    destLng: number,
    label: string
  ) => {
    try {
      setLoadingLocation(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso denegado", "No se puede acceder a tu ubicación");
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const originLat = location.coords.latitude;
      const originLng = location.coords.longitude;

      const url = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;

      Alert.alert(
        "Abrir ubicación",
        `Se abrirá Google Maps hacia ${label}`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Abrir",
            onPress: () =>
              Linking.openURL(url).catch((err) =>
                console.error("Error Maps:", err)
              ),
          },
        ]
      );
    } catch (e) {
      console.error("Error ubicación:", e);
      Alert.alert("Error", "No se pudo obtener la ubicación");
    } finally {
      setLoadingLocation(false);
    }
  };

  /* =======================
     ACCIONES
  ======================== */

  const handleStartTrip = async () => {
    try {
      await runTrip({ TripId: tripId });
      Alert.alert("Éxito", "Viaje iniciado");
      refresh();
    } catch {
      Alert.alert("Error", "No se pudo iniciar el viaje");
    }
  };


  const handlePickupPassenger = async (reservationId: string) => {
    PickUpPassengerService({ reservationId, goingto: "ON_THE_WAY" });
  };
  const handleLocation = async (reservationId: string) => {
    const reservation = tripData?.reservations.find(
      (r) => r.id === reservationId
    );
    if (!reservation?.passenger?.latitude) return;

    openMapsRoute(
      reservation.passenger.latitude as number,
      reservation.passenger.longitude as number,
      `${reservation.passenger.first_name} ${reservation.passenger.last_name}`
    );
  }

  const openPassengerDetails = (reservation: any) => {
    setSelectedPassenger({
      reservationId: reservation.id,
      name: `${reservation.passenger?.first_name ?? ""} ${reservation.passenger?.last_name ?? ""
        }`,
      avatar:
        reservation.passenger?.avatar ??
        "https://cdn-icons-png.flaticon.com/512/847/847969.png",
      phone: reservation.passenger?.account?.phone ?? "Sin número",
      seats: reservation.seatsReserved,
      fare: reservation.passengerTotal,
      address: reservation.route?.origin ?? "",
      latitude: reservation.passenger?.latitude,
      longitude: reservation.passenger?.longitude,
      additionalInfo:
        statusMap[reservation.rideStatus] ?? reservation.rideStatus,
    });
    setModalVisible(true);
  };

  const handleViewLocation = async () => {
    if (!selectedPassenger?.latitude) return;
    setModalVisible(false);

    openMapsRoute(
      selectedPassenger.latitude,
      selectedPassenger.longitude,
      selectedPassenger.name
    );
  };

  const handleConfirmPicked = async () => {
    if (!selectedPassenger?.reservationId) return;

    try {
      const response = await PickedPassengerService({
        reservationId: selectedPassenger.reservationId,
      });

      if (response?.status === "success") {
        Alert.alert("Éxito", response.message);
        refresh();
        setModalVisible(false);
      }
    } catch {
      Alert.alert("Error", "No se pudo confirmar");
    }
  };

  const handleCompleteTrip = async () => {
    try {
      await TripcompletedService({ TripId: tripId });
      refresh();
      refetchCurrentTrip();
      Alert.alert("Éxito", "Viaje completado");
    } catch {
      Alert.alert("Error", "No se pudo completar el viaje");
    }
  };

  return (
    <View style={styles.container}>
      {tripData && (
        <>
          <Header currentTrip={tripData} />

          <ScrollView style={styles.content}>
            <Route currentTrip={tripData} />
            <TripInfo currentTrip={tripData} />
            <Passenger
              currentTrip={tripData}
              handlePickupPassenger={handlePickupPassenger}
              handleLocation={handleLocation}
              openPassengerDetails={openPassengerDetails}
            />
          </ScrollView>

          {tripData.status === "Available" && (
            <Acctions
              handleCancelTrip={() => { }}
              handleStartTrip={handleStartTrip}
            />
          )}

          {tripData.status === "InProgress" && (
            <TouchableOpacity
              style={[styles.actionButton, styles.startButton]}
              onPress={handleCompleteTrip}
            >
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={colors.white}
              />
              <Text style={styles.actionButtonText}>Viaje Completado</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {loadingLocation && (
        <View style={styles.loadingOverlay}>
          <Text style={{ color: colors.white }}>
            Obteniendo ubicación...
          </Text>
        </View>
      )}

      <Modals
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        selectedPassenger={selectedPassenger}
        handleViewLocation={handleViewLocation}
        handleConfirmPicked={handleConfirmPicked}
      />
    </View>
  );
};

export default TripDetailsScreen;
