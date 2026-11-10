import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useHistoryTrips } from "../hooks/useHistoryTrips";
import { StatusTrip } from "../service/History.service";
import { styles } from "../styles/history.styles";

type FilterOption = "all" | StatusTrip;

// Coinciden con los valores de StatusTrip recibidos del backend.
const FILTERS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: StatusTrip.Available, label: "En espera" },
  { value: StatusTrip.InProgress, label: "En curso" },
  { value: StatusTrip.Completed, label: "Completados" },
  { value: StatusTrip.Canceled, label: "Cancelados" },
];

const STATUS: Record<StatusTrip, { label: string; background: string; color: string }> = {
  Available: { label: "En espera", background: colors.lightPurple, color: colors.primary },
  InProgress: { label: "En curso", background: "#E9EEFF", color: "#3D55A4" },
  Completed: { label: "Completado", background: "#E5F6ED", color: "#187A4A" },
  Canceled: { label: "Cancelado", background: "#FDECEC", color: "#B73342" },
};

const EMPTY_TITLES: Record<FilterOption, string> = {
  all: "Aún no tienes viajes",
  Available: "No hay viajes en espera",
  InProgress: "No hay viajes en curso",
  Completed: "No hay viajes completados",
  Canceled: "No hay viajes cancelados",
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return date.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const DriverRidesScreen = () => {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const { trips, loading, error, setFilters, refetch } = useHistoryTrips({
    limit: 20,
    offset: 0,
  });

  useEffect(() => {
    setFilters({
      ...(selectedFilter !== "all" ? { status: selectedFilter } : {}),
      limit: 20,
      offset: 0,
    });
  }, [selectedFilter, setFilters]);

  const viewDetails = (tripId: string) => {
    router.push({
      pathname: "/mod/config/Details",
      params: { TripId: tripId },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" translucent={false} />
      <Header
        title="Historial de viajes"
        subtitle="Consulta tus recorridos como conductor"
        showBackButton={false}
      />

      <View style={styles.filtersSection}>
        <TouchableOpacity
          style={styles.filterSelector}
          activeOpacity={0.8}
          onPress={() => setFilterOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Filtrar viajes por estado. Seleccionado: ${FILTERS.find((item) => item.value === selectedFilter)?.label}`}
        >
          <View style={styles.filterIconContainer}>
            <Ionicons name="filter-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.filterLabelContainer}>
            <Text style={styles.filterHint}>FILTRAR POR ESTADO</Text>
            <Text style={styles.filterSelectedLabel}>
              {FILTERS.find((item) => item.value === selectedFilter)?.label}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Modal
        visible={filterOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterOpen(false)}
      >
        <Pressable style={styles.filterBackdrop} onPress={() => setFilterOpen(false)}>
          <Pressable
            style={styles.filterDialog}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.filterDialogHeader}>
              <Text style={styles.filterDialogTitle}>Estado del viaje</Text>
              <TouchableOpacity
                onPress={() => setFilterOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar filtros"
              >
                <Ionicons name="close" size={23} color={colors.muted} />
              </TouchableOpacity>
            </View>
            {FILTERS.map((filter) => {
              const active = selectedFilter === filter.value;
              return (
                <TouchableOpacity
                  key={filter.value}
                  style={[styles.filterOption, active && styles.filterOptionActive]}
                  onPress={() => {
                    setSelectedFilter(filter.value);
                    setFilterOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.filterOptionText, active && styles.filterOptionTextActive]}>
                    {filter.label}
                  </Text>
                  {active && (
                    <Ionicons name="checkmark-circle" size={21} color={colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.feedbackContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.feedbackDescription}>Cargando tus viajes...</Text>
          </View>
        ) : error ? (
          <View style={styles.feedbackContainer}>
            <View style={styles.feedbackIcon}>
              <Ionicons name="cloud-offline-outline" size={34} color={colors.primary} />
            </View>
            <Text style={styles.feedbackTitle}>No pudimos cargar tus viajes</Text>
            <Text style={styles.feedbackDescription}>
              Comprueba tu conexión y vuelve a intentarlo.
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
              <Ionicons name="refresh-outline" size={18} color={colors.white} />
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : trips.length === 0 ? (
          <View style={styles.feedbackContainer}>
            <View style={styles.feedbackIcon}>
              <Ionicons name="car-outline" size={36} color={colors.primary} />
            </View>
            <Text style={styles.feedbackTitle}>
              {EMPTY_TITLES[selectedFilter]}
            </Text>
            <Text style={styles.feedbackDescription}>
              {selectedFilter === "all"
                ? "Tus recorridos aparecerán aquí cuando estén registrados."
                : "No hay recorridos con este estado. Prueba otro filtro."}
            </Text>
          </View>
        ) : (
          trips.map((trip) => {
            const status = STATUS[trip.status as StatusTrip];
            const reservation =
              trip.reservations.find((item) => item.status === "ACCEPTED") ??
              trip.reservations[0];
            const passengers = trip.totalPassengers ?? 0;
            const rating = trip.rating ?? 0;

            return (
              <View key={trip.id} style={styles.rideCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.tripInfo}>
                    <Ionicons name="calendar-outline" size={16} color={colors.primary} />
                    <Text style={styles.dateText}>{formatDate(trip.createdAt)}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: status?.background ?? colors.light },
                    ]}
                  >
                    <Text style={[styles.statusText, { color: status?.color ?? colors.muted }]}>
                      {status?.label ?? "Estado desconocido"}
                    </Text>
                  </View>
                </View>

                {trip.tripNumber ? (
                  <Text style={styles.tripNumber}>Viaje #{trip.tripNumber}</Text>
                ) : null}

                <View style={styles.routeContainer}>
                  <View style={styles.locationMarker}>
                    <View style={[styles.marker, styles.pickupMarker]} />
                    <View style={styles.dotLine} />
                    <View style={[styles.marker, styles.destinationMarker]} />
                  </View>
                  <View style={styles.locationTexts}>
                    <View style={styles.routeLocation}>
                      <Text style={styles.routeLabel}>ORIGEN</Text>
                      <Text style={styles.location} numberOfLines={2}>
                        {reservation?.route?.origin || "Origen no registrado"}
                      </Text>
                    </View>
                    <View style={styles.routeLocation}>
                      <Text style={styles.routeLabel}>DESTINO</Text>
                      <Text style={styles.location} numberOfLines={2}>
                        {reservation?.route?.destination || "Destino no registrado"}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.tripStats}>
                    <Ionicons name="people-outline" size={17} color={colors.muted} />
                    <Text style={styles.statText}>
                      {passengers} {passengers === 1 ? "pasajero" : "pasajeros"}
                    </Text>
                    {rating > 0 ? (
                      <View style={styles.ratingInfo}>
                        <Ionicons name="star" size={15} color="#E1A500" />
                        <Text style={styles.statText}>{rating}</Text>
                      </View>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    style={styles.detailsButton}
                    onPress={() => viewDetails(trip.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver detalles del viaje ${trip.tripNumber || ""}`}
                  >
                    <Text style={styles.detailsButtonText}>Detalles</Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

export default DriverRidesScreen;
