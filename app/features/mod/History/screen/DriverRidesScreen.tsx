import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useHistoryTrips } from "../hooks/useHistoryTrips";
import { styles } from "../styles/history.styles";

// estados reales del backend
export const StatusTrip = {
  Available: "Available",
  InProgress: "InProgress",
  Completed: "Completed",
  Canceled: "Canceled",
} as const;

type FilterOption = "all" | keyof typeof StatusTrip;

const DriverRidesScreen = () => {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>("all");

  const { trips, loading, error, setFilters } = useHistoryTrips({
    limit: 20,
    offset: 0,
  });
  console.log('trips historial', trips)
  // cada vez que cambie el filtro, actualizamos los filtros del hook
  useEffect(() => {
    if (selectedFilter === "all") {
      setFilters({ limit: 20, offset: 0 });
    } else {
      setFilters({
        status: StatusTrip[selectedFilter], // ✅ string único
        limit: 20,
        offset: 0,
      });
    }
  }, [selectedFilter, setFilters]);

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("es-ES", options);
  };

  // Función para navegar a la pantalla de detalles
  const viewDetails = (tripId: string) => {
    router.push({
      pathname: "/mod/config/Details",
      params: { TripId: tripId }, // ✅ enviamos tripId como parámetro
    });
  };

  // Función para renderizar las estrellas del rating
  const renderRating = (rating: number) => {
    return (
      <View style={styles.ratingContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? "star" : "star-outline"}
            size={16}
            color={colors.warning}
          />
        ))}
        <Text style={styles.ratingText}>({rating})</Text>
      </View>
    );
  };

  return (
    <>
      <StatusBar
        backgroundColor={colors.white}
        barStyle="dark-content"
        translucent={false}
      />
      {/* Header */}
      <Header title="Historial de Viajes" showBackButton={false} white={true} />
      {/* Filtros */}
      <View style={{ backgroundColor: "white", paddingVertical: 10 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "all" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("all")}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === "all" && styles.filterTextActive,
              ]}
            >
              Todos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "Available" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("Available")}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === "Available" && styles.filterTextActive,
              ]}
            >
              Disponibles
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "InProgress" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("InProgress")}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === "InProgress" && styles.filterTextActive,
              ]}
            >
              En progreso
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "Completed" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("Completed")}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === "Completed" && styles.filterTextActive,
              ]}
            >
              Completados
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "Canceled" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("Canceled")}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === "Canceled" && styles.filterTextActive,
              ]}
            >
              Cancelados
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Lista de viajes */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 20 }}
          />
        ) : error ? (
          <View style={{ marginTop: 20, alignItems: "center" }}>
            <Text style={{ color: colors.error, textAlign: "center" }}>
              Ocurrió un error al cargar los viajes.
            </Text>
          </View>
        ) : trips.length > 0 ? (
          trips.map((ride) => {
            const statusUI = ride.status;
            const firstReservation = ride.reservations[0];
            const tripRating = ride.rating || 0; // Valor por defecto 0 si no hay rating
            
            return (
              <View key={ride.id} style={styles.rideCard}>
                <View style={styles.rideHeader}>
                  <View style={styles.dateTimeContainer}>
                    <Text style={styles.dateText}>
                      {formatDate(ride.createdAt)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      statusUI === StatusTrip.Completed
                        ? styles.statusCompleted
                        : statusUI === StatusTrip.Canceled
                          ? styles.statusCancelled
                          : styles.statusCompleted,
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {statusUI === StatusTrip.Completed
                        ? "Completado"
                        : statusUI === StatusTrip.Canceled
                          ? "Cancelado"
                          : statusUI === StatusTrip.InProgress
                            ? "En curso"
                            : "Disponible"}
                    </Text>
                  </View>
                </View>

                <View style={styles.passengerInfo}>
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="people" size={20} color={colors.white} />
                  </View>
                  <View style={styles.passengerDetails}>
                    <Text style={styles.passengerName}>
                      {ride.totalPassengers} pasajero(s)
                    </Text>
                    {tripRating > 0 && renderRating(tripRating)}
                  </View>
                </View>

                <View style={styles.routeContainer}>
                  <View style={styles.locationMarker}>
                    <View style={[styles.marker, styles.pickupMarker]} />
                    <View style={styles.dotLine} />
                    <View style={[styles.marker, styles.destinationMarker]} />
                  </View>
                  <View style={styles.locationTexts}>
                    <Text style={styles.location} numberOfLines={1}>
                      {firstReservation?.route.origin}
                    </Text>
                    <Text style={styles.location} numberOfLines={1}>
                      {firstReservation?.route.destination}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={() => viewDetails(ride.id)}
                >
                  <Text style={styles.detailsButtonText}>
                    Ver detalles del viaje
                  </Text>
                  <MaterialIcons
                    name="keyboard-arrow-right"
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={64} color={colors.muted} />
            <Text style={styles.emptyStateTitle}>No hay viajes</Text>
            <Text style={styles.emptyStateText}>
              {selectedFilter === "Canceled"
                ? "No tienes viajes cancelados"
                : selectedFilter === "Completed"
                  ? "No tienes viajes completados"
                  : selectedFilter === "InProgress"
                    ? "No tienes viajes en curso"
                    : selectedFilter === "Available"
                      ? "No tienes viajes disponibles"
                      : "Aún no tienes historial de viajes"}
            </Text>
          </View>
        )}
      </ScrollView>
    </>
  );
};

export default DriverRidesScreen;