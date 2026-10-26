import { BrandCompactHeader } from "@/components/ui/BrandHeader";

import React, { useMemo, useState } from "react";
import {
  FlatList,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Section from "../components/Section";
import { useHistory } from "../hooks/useHostory";
import { HistoryItem } from "../interface/history.interface";
import { ReservationStatus } from "../service/history.service";
import { styles } from "../styles/styles.history";

type StatusFilter = ReservationStatus | "ALL";

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "ALL", label: "Todos" },
  { key: ReservationStatus.PENDING, label: "Pendiente" },
  { key: ReservationStatus.ACCEPTED, label: "Aceptado" },
  { key: ReservationStatus.DENIED, label: "Denegado" },
  { key: ReservationStatus.REJECTED, label: "Rechazado" },
];

const HistoryTripScreen = () => {
  const [status, setStatus] = useState<StatusFilter>("ALL");

  const { history, loading, error } = useHistory(
    status === "ALL" ? undefined : { status },
  );

  const groupedHistory = useMemo(() => {
    const groups: Record<string, HistoryItem[]> = {};
    const todayStr = new Date().toLocaleDateString("es-ES");

    history.forEach((item) => {
      const dateStr = new Date(item.createdAt).toLocaleDateString("es-ES");
      const key = dateStr === todayStr ? "Hoy" : dateStr;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

    return Object.entries(groups).map(([date, trips]) => ({
      date,
      trips,
    }));
  }, [history]);

  return (
    <>
      <StatusBar backgroundColor="#7129B8" barStyle="light-content" />
      <BrandCompactHeader title="Historial de Viajes" showBackButton={false} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {STATUS_FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterButton,
              status === filter.key && styles.filterButtonActive,
            ]}
            onPress={() => setStatus(filter.key)}
          >
            <Text
              style={[
                styles.filterButtonText,
                status === filter.key && styles.filterButtonTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={{ flex: 1 }}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.textMessage}>Cargando historial...</Text>
          </View>
        ) : error ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.textMessage}>Error al cargar historial</Text>
          </View>
        ) : groupedHistory.length === 0 ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.textMessage}>
              No hay viajes para este estado
            </Text>
          </View>
        ) : (
          <FlatList
            data={groupedHistory}
            keyExtractor={(item) => item.date}
            renderItem={({ item }) => (
              <Section date={item.date} trips={item.trips} />
            )}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </>
  );
};

export default HistoryTripScreen;
