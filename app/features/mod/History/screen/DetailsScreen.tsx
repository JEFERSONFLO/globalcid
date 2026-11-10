import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  historyDetailsServices,
  tripdata,
  TripDataResponse,
} from "../service/History.service";
import Header from "@/components/Header";

const TripDetailsScreen = () => {
  const { TripId } = useLocalSearchParams();
  const TripIdString = String(TripId);
  const [tripData, setTripData] = useState<TripDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState<number | null>(null);

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        if (!TripId) return;
        const data: tripdata = { TripId: TripIdString };
        const response = await historyDetailsServices(data);
        setTripData(response);
      } catch (error) {
        console.log("Error al obtener detalles del viaje:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTripDetails();
  }, [TripId]);

  // Función para formatear la fecha
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);

      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        return "Fecha no disponible";
      }

      // Formatear fecha: "15 de noviembre de 2023"
      const optionsDate: Intl.DateTimeFormatOptions = {
        day: "numeric",
        month: "long",
        year: "numeric",
      };

      // Formatear hora: "08:30 AM"
      const optionsTime: Intl.DateTimeFormatOptions = {
        hour: "2-digit",
        minute: "2-digit",
        hour12: undefined,
      };

      const formattedDate = date.toLocaleDateString("es-ES", optionsDate);
      const formattedTime = date.toLocaleTimeString("es-ES", optionsTime);

      return `${formattedDate} - ${formattedTime}`;
    } catch (error) {
      console.log("Error formateando fecha:", error);
      return "Fecha no disponible";
    }
  };

  const handleChatPress = (name: string) => {
    router.push({
      pathname: "/(tabs)/mod/driver/chat/chat",
      params: { name },
    });
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!tripData) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={{ color: colors.text }}>
          No se encontraron datos del viaje.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Detalles del viaje" white={true} />
      <ScrollView style={styles.scrollView}>
        {/* Información de la ruta */}
        <View style={styles.routeSection}>
          <Text style={styles.sectionTitle}>Ruta del Viaje</Text>

          <View style={styles.routeContainer}>
            <View style={styles.routePoint}>
              <View style={styles.pointIndicator} />
              <Text style={styles.routeText}>Origen</Text>
            </View>
            <Text style={styles.origin}>{tripData.origin}</Text>

            <View style={styles.divider} />

            <View style={styles.routePoint}>
              <View
                style={[styles.pointIndicator, styles.destinationIndicator]}
              />
              <Text style={styles.routeText}>Destino</Text>
            </View>
            <Text style={styles.destination}>{tripData.destination}</Text>
          </View>
        </View>

        {/* Fecha del viaje */}
        <View style={styles.dateSection}>
          <Text style={styles.sectionTitle}>Fecha del Viaje</Text>
          <Text style={styles.dateText}>{formatDate(tripData.date)}</Text>
        </View>

        {/* Lista de pasajeros */}
        <View style={styles.passengersSection}>
          <Text style={styles.sectionTitle}>Pasajeros</Text>
          {tripData.passengers.map((passenger) => (
            <View key={passenger.id} style={styles.passengerCard}>
              <View style={styles.passengerInfo}>
                <Image
                  source={{ uri: passenger.avatar }}
                  style={styles.avatar}
                />
                <View style={styles.passengerDetails}>
                  <Text style={styles.passengerName}>{passenger.name}</Text>
                  <Text style={styles.passengerSeat}>
                    Asiento: {passenger.seat}
                  </Text>
                </View>
              </View>

              <View style={styles.passengerCredits}>
                <Text style={styles.creditsText}>
                  Tarifa: S/ {Number(passenger.credits ?? 0).toFixed(2)}
                </Text>
                <TouchableOpacity
                  style={styles.chatButton}
                  onPress={() => handleChatPress(passenger.name)}
                >
                  <Text style={styles.chatButtonText}>Chat</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.dark,
    marginBottom: 12,
  },
  routeSection: {
    backgroundColor: colors.cardBackground,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  routeContainer: {
    marginLeft: 8,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  pointIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
    marginRight: 8,
  },
  destinationIndicator: {
    backgroundColor: colors.success,
  },
  routeText: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "600",
  },
  origin: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 20,
    marginBottom: 12,
  },
  destination: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 20,
  },
  divider: {
    height: 20,
    width: 2,
    backgroundColor: colors.border,
    marginLeft: 5,
    marginVertical: 4,
  },
  dateSection: {
    backgroundColor: colors.cardBackground,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: "500",
  },
  passengersSection: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  passengerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  passengerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  passengerDetails: {
    flex: 1,
  },
  passengerName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  passengerSeat: {
    fontSize: 14,
    color: colors.muted,
  },
  passengerCredits: {
    alignItems: "flex-end",
  },
  creditsText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    marginBottom: 8,
  },
  chatButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 70,
  },
  chatButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default TripDetailsScreen;
