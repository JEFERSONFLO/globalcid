import * as Location from "expo-location";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useSocket } from "@/context/WebSocketContext";
import { useLocationMy } from "@/features/location/hooks/useLocationMy";
import { MyLocation } from "@/features/location/types/mylocation";
import { colors } from "@/theme/colors";
import { api } from "@/services/axiosInstance";
import { getToken } from "@/services/asyncStorageService";
import { Ionicons } from "@expo/vector-icons";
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
  const [fare, setFare] = useState("");
  const [fareDraft, setFareDraft] = useState("");
  const [fareLoading, setFareLoading] = useState(true);
  const [fareError, setFareError] = useState(false);
  const [fareSaving, setFareSaving] = useState(false);
  const [canEditFare, setCanEditFare] = useState(false);
  const [editingFare, setEditingFare] = useState(false);

  const { lastReservationPending, socket } = useSocket();
  const { currentTrip, refetch } = useCurrentTrip();
  const { sendLocation } = useLocationMy();

  const {
    data: tripRequests,
    loading,
    error,
    refresh,
  } = useReservationPending();

  const loadFare = useCallback(async () => {
    try {
      setFareLoading(true);
      setFareError(false);
      const token = await getToken();
      const { data } = await api.get("/driver/fare-per-seat", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const value = data.farePerSeat == null ? "" : String(data.farePerSeat);
      setFare(value);
      setFareDraft(value);
      setCanEditFare(data.canEdit === true);
    } catch {
      setFareError(true);
    } finally {
      setFareLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFare();
  }, [loadFare]);

  const saveFare = async () => {
    const parsed = Number(fareDraft.trim().replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0 ||
      Math.abs(Math.round(parsed * 100) - parsed * 100) > 0.000001) {
      Alert.alert("Tarifa inválida", "Ingresa un importe mayor a cero, con máximo dos decimales.");
      return;
    }

    try {
      setFareSaving(true);
      const token = await getToken();
      const { data } = await api.patch("/driver/fare-per-seat", {
        farePerSeat: parsed,
      }, { headers: { Authorization: `Bearer ${token}` } });
      const value = String(data.farePerSeat);
      setFare(value);
      setFareDraft(value);
      setCanEditFare(data.canEdit === true);
      setEditingFare(false);
      Alert.alert("Tarifa guardada", "El precio por asiento se aplicará a las nuevas reservas.");
    } catch {
      Alert.alert("No se pudo guardar", "Comprueba que tu viaje siga disponible y sin reservas pendientes o aceptadas.");
      void loadFare();
    } finally {
      setFareSaving(false);
    }
  };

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

  useEffect(() => {
    if (!socket) return;
    const handleExpired = () => {
      void refresh();
      void refetch();
    };
    socket.on("reservationExpired", handleExpired);
    return () => { socket.off("reservationExpired", handleExpired); };
  }, [socket, refresh, refetch]);

  // Pull to refresh
  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
      await refresh();
      await loadFare();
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
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Header />

        <View style={fareStyles.card}>
          <View style={fareStyles.heading}>
            <View style={fareStyles.iconBox}>
              <Ionicons name="pricetag-outline" size={23} color={colors.primary} />
            </View>
            <View style={fareStyles.headingText}>
              <Text style={fareStyles.title}>Tu tarifa por asiento</Text>
              <Text style={fareStyles.subtitle}>El precio que verán tus pasajeros</Text>
            </View>
            {!fareLoading && !fareError && canEditFare && !editingFare && (
              <TouchableOpacity
                style={fareStyles.editButton}
                onPress={() => {
                  setFareDraft(fare);
                  setEditingFare(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={fare ? "Cambiar tarifa por asiento" : "Configurar tarifa por asiento"}
              >
                <Ionicons name="pencil-outline" size={15} color={colors.primary} />
                <Text style={fareStyles.editText}>{fare ? "Cambiar" : "Configurar"}</Text>
              </TouchableOpacity>
            )}
          </View>

          {fareLoading ? (
            <ActivityIndicator color={colors.primary} style={fareStyles.loading} />
          ) : fareError ? (
            <TouchableOpacity onPress={() => void loadFare()} style={fareStyles.retry}>
              <Text style={fareStyles.hint}>No se pudo cargar la tarifa. Toca para reintentar.</Text>
            </TouchableOpacity>
          ) : editingFare ? (
            <View style={fareStyles.editor}>
              <View style={fareStyles.inputRow}>
                <Text style={fareStyles.currency}>S/</Text>
                <TextInput
                  style={fareStyles.input}
                  value={fareDraft}
                  onChangeText={setFareDraft}
                  keyboardType="decimal-pad"
                  placeholder="Ej. 8.50"
                  autoFocus
                  editable={!fareSaving}
                  accessibilityLabel="Nueva tarifa por asiento en soles"
                />
              </View>
              <View style={fareStyles.editorActions}>
                <TouchableOpacity
                  style={fareStyles.cancelButton}
                  disabled={fareSaving}
                  onPress={() => setEditingFare(false)}
                >
                  <Text style={fareStyles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[fareStyles.saveButton, fareSaving && { opacity: 0.6 }]}
                  disabled={fareSaving}
                  onPress={() => void saveFare()}
                >
                  <Text style={fareStyles.saveText}>{fareSaving ? "Guardando..." : "Guardar tarifa"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <>
              <Text style={fareStyles.amount}>
                {fare ? `S/ ${Number(fare).toFixed(2)}` : "Sin configurar"}
              </Text>
              <Text style={fareStyles.hint}>
                {canEditFare
                  ? "Puedes ajustarla antes de recibir reservas."
                  : "Tarifa fija: hay reservas pendientes o aceptadas."}
              </Text>
            </>
          )}
        </View>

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

const fareStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: "#E6D7F3",
    borderWidth: 1,
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 2,
    padding: 16,
  },
  heading: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 42, height: 42, borderRadius: 13,
    backgroundColor: colors.lightPurple,
    alignItems: "center", justifyContent: "center",
  },
  headingText: { flex: 1 },
  title: { color: colors.dark, fontWeight: "700", fontSize: 16 },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 3 },
  editButton: {
    flexDirection: "row", alignItems: "center", gap: 4,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: colors.lightPurple,
  },
  editText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  amount: { color: colors.primary, fontWeight: "800", fontSize: 27, marginTop: 14 },
  hint: { fontSize: 12, color: colors.muted, marginTop: 5 },
  loading: { marginVertical: 20 },
  retry: { paddingVertical: 12 },
  editor: { marginTop: 14, gap: 12 },
  inputRow: {
    flexDirection: "row", alignItems: "center", borderWidth: 1,
    borderColor: colors.border, borderRadius: 12,
    backgroundColor: colors.white, paddingHorizontal: 12,
  },
  currency: { color: colors.primary, fontSize: 17, fontWeight: "700" },
  input: { flex: 1, paddingVertical: 11, paddingLeft: 10, color: colors.text, fontSize: 17 },
  editorActions: { flexDirection: "row", gap: 10 },
  cancelButton: {
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12,
    backgroundColor: colors.lightPurple, alignItems: "center", justifyContent: "center",
  },
  cancelText: { color: colors.primary, fontWeight: "600" },
  saveButton: {
    flex: 1, paddingVertical: 12, paddingHorizontal: 16,
    borderRadius: 12, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center",
  },
  saveText: { color: colors.white, fontWeight: "700" },
});
