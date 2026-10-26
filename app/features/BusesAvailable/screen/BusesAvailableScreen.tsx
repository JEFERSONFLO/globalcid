// GLOBALCID_BUSES_ACCORDION_V10_3
import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BusCard from "../components/card/BusCard";
import { useBuses } from "../hooks/useBuses";
import type { BusesResponse, TravelType, TypeBus } from "../types/Bus.type";

const single = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? value[0] ?? "" : value ?? "";

const formatShortDate = (value: string) => {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
};

export default function BusesAvailableScreen() {
  const params = useLocalSearchParams();
  const id = single(params.id);
  const date = single(params.date);
  const company = single(params.company);
  const origin = single(params.origin);
  const destination = single(params.destination);
  const typeTripParam = single(params.typeTrip);
  const typeBusParam = single(params.typeBus);

  const travelType: TravelType =
    typeTripParam === "tourismTrip" || typeTripParam === "studyExcursion"
      ? typeTripParam
      : "standardTrip";
  const vehicleTypeCompany: TypeBus = typeBusParam === "minivan" ? "minivan" : "bus";

  // Cards are collapsed by default; each item can be expanded independently.
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [expandedServices, setExpandedServices] = useState<string | null>(null);

  // An itinerary change should not carry accordion state into a new search.
  useEffect(() => {
    setExpandedIds(new Set());
    setExpandedServices(null);
  }, [id, company, date, travelType, vehicleTypeCompany]);
  const [, setSelectedBus] = useState<BusesResponse | null>(null);
  const [, setPhotosModalVisible] = useState(false);

  const openPhotosModal = (bus: BusesResponse) => {
    setSelectedBus(bus);
    setPhotosModalVisible(true);
  };

  const hasRequiredParams = !!id && !!date && !!company;
  const { data, isPending, isError, error, refetch } = useBuses(
    {
      id: company,
      date,
      idRoute: id,
      travelType,
      vehicleTypeCompany,
    },
    hasRequiredParams,
  );

  const handleSelectBus = (item: BusesResponse) => {
    router.push({
      pathname: "/Shedule/company/seat/SeatBus",
      params: {
        busId: item.bus.id,
        busName: item.bus.name,
        idRoute: id,
        origin,
        destination,
        date,
        departureTime: item.departureTime,
        arrivalTime: item.arrivalTime,
        durationMinutes: item.durationMinutes,
        price: item.price,
        busAvailabilityId: item.id,
        maxSize: item.bus.maxSize,
        maxWeight: item.bus.maxWeight,
      },
    });
  };

  const status = !hasRequiredParams
    ? "missing"
    : isPending
      ? "loading"
      : isError
        ? "error"
        : (data?.length ?? 0) === 0
          ? "empty"
          : "ready";

  const listCount = data?.length ?? 0;
  const allExpanded = listCount > 0 && !!data?.every((bus) => expandedIds.has(bus.id));

  const toggleBus = (busId: string) => {
    setExpandedIds((previous) => {
      const next = new Set(previous);
      if (next.has(busId)) next.delete(busId);
      else next.add(busId);
      return next;
    });
  };

  const toggleAll = () => {
    if (!data?.length) return;
    setExpandedIds(allExpanded ? new Set() : new Set(data.map((bus) => bus.id)));
  };
  const tripLabel = `${origin || "Origen"} → ${destination || "Destino"}`;

  const statusContent = () => {
    if (status === "ready") return null;
    if (status === "loading") {
      return (
        <View style={styles.feedback}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.feedbackTitle}>Buscando buses disponibles</Text>
          <Text style={styles.feedbackText}>Consultando salidas y horarios para la fecha seleccionada.</Text>
        </View>
      );
    }
    return (
      <View style={styles.feedback}>
        <MaterialIcons
          name={status === "empty" ? "directions-bus" : "error-outline"}
          size={42}
          color={colors.primary}
        />
        <Text style={styles.feedbackTitle}>
          {status === "missing"
            ? "Faltan datos del viaje"
            : status === "empty"
              ? "No encontramos buses disponibles"
              : "No pudimos cargar los buses"}
        </Text>
        <Text style={styles.feedbackText}>
          {status === "missing"
            ? "Vuelve al paso anterior y selecciona nuevamente la empresa y la fecha."
            : status === "empty"
              ? "Prueba otra fecha o cambia la empresa para ver más opciones."
              : error?.message ?? "Comprueba tu conexión y vuelve a intentarlo."}
        </Text>
        <View style={styles.feedbackActions}>
          {status === "error" ? (
            <TouchableOpacity style={styles.primaryAction} onPress={() => { void refetch(); }}>
              <Text style={styles.primaryActionText}>Reintentar</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.secondaryAction} onPress={() => router.back()}>
            <Text style={styles.secondaryActionText}>Cambiar selección</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Buses Disponibles" white={true} />
      <FlatList
        data={status === "ready" ? data ?? [] : []}
        keyExtractor={(item) => item.id}
        extraData={expandedIds}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.summaryCard}>
            <View style={styles.summaryTopRow}>
              <View style={styles.routeBadge}>
                <MaterialIcons name="alt-route" size={16} color={colors.primary} />
                <Text style={styles.routeBadgeText}>Ruta seleccionada</Text>
              </View>
              {!!date ? (
                <View style={styles.dateBadge}>
                  <MaterialIcons name="calendar-month" size={15} color={colors.primary} />
                  <Text style={styles.dateBadgeText}>{formatShortDate(date)}</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.routeText}>{tripLabel}</Text>
            <Text style={styles.routeSubtext}>
              {status === "ready"
                ? `${listCount} ${listCount === 1 ? "bus disponible" : "buses disponibles"}`
                : vehicleTypeCompany === "minivan"
                  ? "Buscando minivanes disponibles"
                  : "Buscando buses disponibles"}
            </Text>

            <View style={styles.summaryMetaRow}>
              <View style={styles.summaryMetaChip}>
                <MaterialIcons name="directions-bus" size={15} color={colors.primary} />
                <Text style={styles.summaryMetaText}>
                  {vehicleTypeCompany === "minivan" ? "Minivan" : "Bus"}
                </Text>
              </View>
              <View style={styles.summaryMetaChip}>
                <MaterialIcons name="swap-horiz" size={15} color={colors.primary} />
                <Text style={styles.summaryMetaText}>
                  {travelType === "standardTrip"
                    ? "Viaje estándar"
                    : travelType === "tourismTrip"
                      ? "Turismo"
                      : "Excursión"}
                </Text>
              </View>
            </View>
            {status === "ready" && listCount > 0 ? (
              <View style={styles.accordionToolbar}>
                <Text style={styles.accordionCount}>
                  {expandedIds.size === 0 ? "Vista resumida" : allExpanded ? "Todos los detalles visibles" : "Vista personalizada"}
                </Text>
                <TouchableOpacity
                  style={styles.accordionToggleAll}
                  onPress={toggleAll}
                  accessibilityRole="button"
                  accessibilityLabel={allExpanded ? "Colapsar todos los buses" : "Expandir todos los buses"}
                  accessibilityState={{ expanded: allExpanded }}
                >
                  <Text style={styles.accordionToggleText}>
                    {allExpanded ? "Colapsar todos" : "Expandir todos"}
                  </Text>
                  <MaterialIcons
                    name={allExpanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={statusContent}
        renderItem={({ item }) => (
          <BusCard
            item={item}
            expanded={expandedIds.has(item.id)}
            onToggle={toggleBus}
            expandedServices={expandedServices}
            toggleServices={(busId) => setExpandedServices((old) => (old === busId ? null : busId))}
            handleSelectBus={handleSelectBus}
            openPhotosModal={openPhotosModal}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light },
  listContainer: { paddingHorizontal: 14, paddingBottom: 28, flexGrow: 1 },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.lightPurple,
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  routeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.lightPurple,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  routeBadgeText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.light,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateBadgeText: { color: colors.dark, fontSize: 12, fontWeight: "700" },
  routeText: { color: colors.dark, fontSize: 24, lineHeight: 30, fontWeight: "800" },
  routeSubtext: { color: colors.muted, fontSize: 14, marginTop: 4 },
  summaryMetaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  summaryMetaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.light,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  summaryMetaText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  accordionToolbar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingTop: 13, marginTop: 13, borderTopWidth: 1, borderTopColor: colors.lightPurple, gap: 8,
  },
  accordionCount: { color: colors.muted, fontSize: 12, flexShrink: 1 },
  accordionToggleAll: {
    minHeight: 44, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", gap: 2,
  },
  accordionToggleText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  feedback: { alignItems: "center", justifyContent: "center", paddingVertical: 72, paddingHorizontal: 20 },
  feedbackTitle: { marginTop: 14, fontSize: 18, fontWeight: "800", textAlign: "center", color: colors.dark },
  feedbackText: { marginTop: 8, fontSize: 14, lineHeight: 21, textAlign: "center", color: colors.muted },
  feedbackActions: { marginTop: 18, gap: 10, width: "100%", maxWidth: 260 },
  primaryAction: {
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryActionText: { color: colors.white, fontSize: 14, fontWeight: "700" },
  secondaryAction: {
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.lightPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryActionText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
});
