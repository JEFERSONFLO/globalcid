import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StatusBar } from "react-native";

import { useSocket } from "@/context/WebSocketContext";
import { useLocationMy } from "@/features/location/hooks/useLocationMy";
import { MyLocation } from "@/features/location/types/mylocation";
import { colors } from "@/theme/colors";
import QuickActions from "../components/QuickActions/QuickActions";
import TripRequests from "../components/TripRequests/TripRequests";
import CurrentsTrip from "../components/cards/CurrentTrip";
import VehicleInfo from "../components/cards/VehicleInfo";
import Header from "../components/header/Header";
import PassengerDetailsModal from "../components/modal/PassengerDetailsModal";
import { useCurrentTrip } from "../hooks/useCurrentTrip";
import { useReservationPending } from "../hooks/useReservationPending";
import { TripRequestInterface } from "../interfaces/TripsRequest.interface";
import { reservationsAction } from "../services/reservationsAction.service";

const DriverDashboardScreen = () => {
  const [showPassengerDetails, setShowPassengerDetails] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<TripRequestInterface | null>(
    null
  );
  const [refreshing, setRefreshing] = useState(false);

  const { lastReservationPending } = useSocket();
  const { currentTrip, refetch } = useCurrentTrip();
  const { sendLocation } = useLocationMy();

  const {
    data: tripRequests,
    loading,
    error,
    refresh,
  } = useReservationPending();

  // Enviar ubicación al entrar
  useEffect(() => {
    const sendCurrentLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permiso de ubicación denegado");
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const loc: MyLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      try {
        await sendLocation(loc);
        console.log("Ubicación enviada correctamente");
      } catch (err) {
        console.error("Error enviando ubicación:", err);
      }
    };

    sendCurrentLocation();
  }, [sendLocation]);

  // Nuevas reservas recibidas por socket
  useEffect(() => {
    if (!lastReservationPending) return;
    refresh();
  }, [lastReservationPending, refresh]);

  // Pull to refresh
  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  // Funciones de manejo
  const viewTripDetails = (trip: TripRequestInterface) => {
    setSelectedTrip(trip);
    setShowPassengerDetails(true);
  };

  const handleAccept = async (trip: TripRequestInterface) => {
    try {
      await reservationsAction({ reservationId: trip.id, action: "ACCEPTED" });
      await refetch();
      await refresh();
    } catch (error) {
      console.error("No se pudo aceptar la reserva:", error);
    }
  };

  const handleReject = async (tripId: string) => {
    try {
      await reservationsAction({ reservationId: tripId, action: "REJECTED" });
      await refetch();
      await refresh();
    } catch (error) {
      console.error("No se pudo rechazar la reserva:", error);
    }
  };

  return (
    <>

      <StatusBar
        backgroundColor={colors.white}
        barStyle="dark-content"
        translucent={false}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Header />

        <VehicleInfo
          availableSeats={currentTrip?.seatsAvailable}
          totalSeats={currentTrip?.seats}
        />

        <CurrentsTrip currentTrip={currentTrip} />

        {loading && <></>}
        {error && <></>}

        <TripRequests
          tripRequests={tripRequests.slice(0, 4)}
          viewTripDetails={viewTripDetails}
          acceptTrip={handleAccept}
          rejectTrip={handleReject}
        />

        <QuickActions />
      </ScrollView>

      <PassengerDetailsModal
        showPassengerDetails={showPassengerDetails}
        setShowPassengerDetails={setShowPassengerDetails}
        selectedTrip={selectedTrip}
      />
    </>
  );
};

export default DriverDashboardScreen;
