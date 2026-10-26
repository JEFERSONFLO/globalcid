import FilterBar from "@/components/FilterBar";
import { BrandCompactHeader } from "@/components/ui/BrandHeader";
import { useHistoryReservationBus } from "@/features/BusesAvailable/hooks/useReservationBusId";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from "react-native";
import ReservationCard from "../components/ReservationCard";
import {
  ReservationItem,
  ReservationStatus,
} from "../services/history.service";
import { styles } from "../styles/history";

const AllTripRequestsScreen = () => {
  const [selectedFilter, setSelectedFilter] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ReservationItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const loadingMoreRef = useRef(false);

  const {
    data: reservations,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useHistoryReservationBus(
    selectedFilter as ReservationStatus | undefined,
    page,
    20
  );

  // Acumular resultados por página
  useEffect(() => {
    if (reservations) {
      if (page === 1) {
        setItems(reservations);
      } else {
        setItems((prev) => [...prev, ...reservations]);
      }
      loadingMoreRef.current = false;
      setRefreshing(false);
    }
  }, [reservations]);

  // Reset al cambiar filtro
  useEffect(() => {
    setPage(1);
    loadingMoreRef.current = false;
  }, [selectedFilter]);

  // Scroll automático: detectar fin de scroll
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    const isBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 80;

    if (isBottom && !isFetching && !loadingMoreRef.current) {
      loadingMoreRef.current = true;
      setPage((prev) => prev + 1);
    }
  };

  // Refresh control
  const onRefresh = async () => {
    await refetch();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return colors.info;
      case "ACCEPTED":
        return colors.success;
      case "REJECTED":
        return colors.error;
      case "DENIED":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Pendiente";
      case "ACCEPTED":
        return "Aceptado";
      case "REJECTED":
        return "Rechazado";
      case "DENIED":
        return "Denegado";
      default:
        return "Desconocido";
    }
  };

  const handleViewDetails = (id: string) => {
    router.push({
      pathname: "/Shedule/reservation/ReservationDetails",
      params: { idReservation: id },
    });
  };

  const filterOptions: { value: ReservationStatus | ""; label: string }[] = [
    { value: "", label: "Todas" },
    { value: "ACCEPTED", label: "Aceptadas" },
    { value: "PENDING", label: "Pendientes" },
    { value: "REJECTED", label: "Rechazadas" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <BrandCompactHeader title="Historial de Reservas" showBackButton={false} />
      <FilterBar
        options={filterOptions}
        selected={selectedFilter}
        onSelect={setSelectedFilter}
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={100}
        bounces={false}
        overScrollMode="never"
        decelerationRate="fast"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {items.length > 0 ? (
          <>
            {items.map((item) => (
              <ReservationCard
                key={item.id}
                item={item}
                onViewDetails={handleViewDetails}
                getStatusColor={getStatusColor}
                getStatusText={getStatusText}
                styles={styles}
              />
            ))}

            {isFetching && page > 1 && (
              <View style={{ padding: 15 }}>
                <ActivityIndicator color={colors.primary} />
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons
              name="document-text-outline"
              size={64}
              color={colors.muted}
            />
            <Text style={styles.emptyStateTitle}>No hay resultados</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AllTripRequestsScreen;
