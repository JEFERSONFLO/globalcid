import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import SeatsLayout from "../components/seats/SeatsLayout";
import WaitingModal from "../components/seats/WaitingModal";

import { useReservation } from "../hooks/useReservation";
import { useSeatsVehicleV2 } from "../hooks/useSeats";
import { updateSeatInterface, useUpdateSeat } from "../hooks/useUpdateSeat";
import { DriverDetail } from "../types/DriverDetailType";
import { Seats, SeatSubmit } from "../types/model/SeatSubmit.model";

export default function ReservationsSeatsScreen() {
  const { driver, route, origin, destination } = useLocalSearchParams();

  const parsedDriver: DriverDetail = JSON.parse(driver as string);
  const reouterId = JSON.parse(route as string);
  const driverId = parsedDriver.id;
  const vehicleId = parsedDriver.vehicles[0].id;
  const driverName = `${parsedDriver.alias.split(" ")[0]}`;
  const {
    seats,
    loading: loadingSeat,
    errorMessage,
    refetch,
  } = useSeatsVehicleV2(driverId as string);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const farePerSeat = Number(parsedDriver.farePerSeat ?? 0);
  const [isWaitingForDriver, setIsWaitingForDriver] = useState(false);
  const {
    reservation,
    loading: loadingReservation,
    errorMessage: errorMessageReservation,
    reservationCreate,
  } = useReservation();

  const [updateSeat, setUpdateSeat] = useState<updateSeatInterface>();
  useUpdateSeat((succes: updateSeatInterface) => {
    setUpdateSeat(succes);
  });

  useEffect(() => {
    if (updateSeat) {
      refetch();
    }
  }, [updateSeat, refetch]);

  const toggleSeatSelection = (
    id: string,
    seatIndex: number,
    isAvailable: boolean
  ) => {
    if (!isAvailable) return;

    setSelectedSeats((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };
  const handleReservation = async () => {
    const seatsDataSend: Seats[] = selectedSeats.map((id) => ({
      idSeat: String(id),
    }));

    const reservationData: SeatSubmit = {
      idDriver: String(driverId),
      idRoute: reouterId,
      idVehicle: vehicleId,
      quotedFarePerSeat: farePerSeat,
      seats: seatsDataSend,
    };
    console.log("Reservation Data:", reservationData);
    try {
      const createdReservation = await reservationCreate(reservationData);

      if (createdReservation) {
        router.push({
          pathname: "/RideDetails",
          params: {
            driver: driverId,
            route,
            origin,
            destination,
            seats: JSON.stringify(seatsDataSend),
            vehicleId,
            credits: (farePerSeat * selectedSeats.length).toFixed(2),
            reservationId: createdReservation.id,
            expiresAt: createdReservation.expiresAt,
          },
        });
      }
    } catch (error: any) {
      alert(`❌ ${error.message}`);
    }
  };
  const back = () => {
    router.back();
  };

  return (
    <>
      <StatusBar
        backgroundColor="white"
        barStyle="dark-content"
        translucent={false}
      />
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>¿Cuántos asientos necesitas?</Text>
          <Text style={styles.subtitle}>
            Toca para seleccionar la cantidad de asientos disponibles (Total:{" "}
            {/*    {seats.length}) */}
          </Text>
        </View>

        <View style={styles.headerSubcontent}>
          <View>
            <Text style={styles.titleSubcontent}>Conductor</Text>
            <View style={styles.textsSubcontent}>
              <Text style={styles.subtitleSubcontent}>{driverName}</Text>
            </View>
          </View>
          <Text style={styles.headerIcon}>
            {parsedDriver.vehicles[0].plate}
          </Text>
        </View>

        <View style={{ padding: 16, marginBottom: 14,
            backgroundColor: colors.lightPurple, borderRadius: 12 }}>
          <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 16 }}>
            {farePerSeat > 0
              ? `S/ ${farePerSeat.toFixed(2)} por asiento`
              : "Tarifa no configurada"}
          </Text>
          {selectedSeats.length > 0 && farePerSeat > 0 && (
            <Text style={{ color: colors.text, marginTop: 4 }}>
              Total: S/ {(Math.round(farePerSeat * 100) * selectedSeats.length / 100).toFixed(2)}
            </Text>
          )}
        </View>

        {loadingSeat ? (
          <>
            <View style={styles.contentLoading}>
              <ActivityIndicator size="large" color="#000" />
            </View>
          </>
        ) : (
          <SeatsLayout
            seatsData={seats}
            selectedSeats={selectedSeats}
            toggleSeatSelection={toggleSeatSelection}
          />
        )}

        <TouchableOpacity
          style={[
            styles.registerButton,
            (selectedSeats.length === 0 || farePerSeat <= 0) && styles.registerButtonDisabled,
          ]}
          disabled={selectedSeats.length === 0 || farePerSeat <= 0 || loadingReservation}
          onPress={handleReservation}
        >
          <Text style={styles.registerButtonText}>
            {loadingReservation
              ? "Enviando..."
              : selectedSeats.length > 0
                ? `Reservar ${selectedSeats.length} asiento(s)`
                : "Selecciona asientos"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backButton} onPress={back}>
          <Text style={styles.backButtonText}>Regresar</Text>
        </TouchableOpacity>
        <WaitingModal
          visible={isWaitingForDriver}
          onCancel={() => setIsWaitingForDriver(false)}
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 10,
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    alignSelf: "flex-start",
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    backgroundColor: colors.muted,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    marginBottom: 20,
  },
  headerSubcontent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 24,
    marginBottom: 24,
    backgroundColor: colors.primary,
    borderRadius: 16,
  },
  textsSubcontent: {
    flexDirection: "row",
    alignItems: "center",
  },
  titleSubcontent: {
    color: colors.white,
    fontWeight: "500",
    marginBottom: 4,
  },
  subtitleSubcontent: {
    color: colors.white,
    fontSize: 20,
    fontWeight: "bold",
  },
  headerIcon: {
    marginLeft: "auto",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.white,
    color: colors.white,
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  seatsContainer: {
    marginBottom: 20,
    backgroundColor: colors.light,
    paddingHorizontal: 20,
    paddingVertical: 40,
    borderRadius: 10,
  },
  seatButton: {
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: colors.white,
  },
  seatInfoContainer: {
    flexDirection: "column",
  },
  seatText: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "500",
  },
  seatPositionText: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 4,
  },
  seatPositionTextSelected: {
    color: colors.light,
  },
  seatSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  seatTextSelected: {
    color: colors.white,
    fontWeight: "bold",
  },
  registerButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 24,
    marginBottom: 12,
  },
  registerButtonDisabled: {
    opacity: 0.5,
  },
  registerButtonText: {
    color: colors.white,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  backButton: {
    backgroundColor: colors.white,
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  backButtonText: {
    color: colors.primary,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    width: "90%",
  },
  modalText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 5,
    textAlign: "center",
    color: colors.text,
  },
  modalSubText: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 20,
  },
  cancelButton: {
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  cancelButtonText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: "600",
  },
  layout6: { gap: 12 },
  layout10: { gap: 12 },
  layout14: { gap: 12 },
  layoutDefault: { gap: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 8,
  },

  driverBox: {
    backgroundColor: colors.dark,
    borderRadius: 8,
    marginRight: 16,
    paddingVertical: 25,
    paddingHorizontal: 25,
  },

  driverText: {
    color: colors.white,
    fontWeight: "bold",
  },
  seatOccupied: {
    backgroundColor: colors.error,
    borderColor: colors.border,
  },
  seatTextOccupied: {
    color: colors.white,
    textDecorationLine: "line-through",
  },

  /* Modal  */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  contentLoading: {
    height: 400,
    display: "flex",
    justifyContent: "center",
  },
});
