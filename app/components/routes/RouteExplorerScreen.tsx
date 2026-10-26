// GLOBALCID_ROUTE_EXPLORER_V9
// Misma experiencia de búsqueda para rutas rápidas y viajes programados.
import RouteCard from "@/components/routes/RouteCard";
import RouteSearchFilters, { type RouteFilterSelection } from "@/components/routes/RouteSearchFilters";
import { BrandCompactHeader } from "@/components/ui/BrandHeader";
import { useRoutes } from "@/features/Schedule/hook/useScheduledRoutes";
import type { TripMode } from "@/features/routes/services/routes.service";
import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Route } from "@/features/routes/types/Route";

const canonical = (text: string) => text.trim().toLocaleLowerCase("es");

export default function RouteExplorerScreen({ mode }: { mode: TripMode }) {
  const scheduled = mode === "RESERVED";
  const { data, isPending, isError, refetch, isRefetching } = useRoutes(mode);
  const routes = useMemo(() => {
    const all = data ?? [];
    return scheduled ? all.filter((route) => route.active) : all;
  }, [data, scheduled]);
  const [filters, setFilters] = useState<RouteFilterSelection>({ origin: "", destination: "" });

  const filtered = useMemo(() => routes.filter((route) =>
    (!filters.origin || canonical(route.origin) === canonical(filters.origin)) &&
    (!filters.destination || canonical(route.destination) === canonical(filters.destination))
  ), [routes, filters.origin, filters.destination]);

  const openRoute = (route: Route) => {
    if (scheduled) {
      router.push({
        pathname: "/Shedule/InitialScreenSchedule",
        params: { id: route.id, origin: route.origin, destination: route.destination },
      });
    } else {
      router.push({
        pathname: "/driver/AvailableDrivers",
        params: { id: route.id, origin: route.origin, destination: route.destination },
      });
    }
  };

  const hasFilters = !!filters.origin || !!filters.destination;
  const reset = () => setFilters({ origin: "", destination: "" });

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" translucent={false} />
      <BrandCompactHeader title={scheduled ? "Viajes programados" : "Todas las rutas"} />
      <RouteSearchFilters routes={routes} value={filters} onChange={setFilters} />
      <View style={styles.resultsTitleRow}>
        <Text style={styles.resultsTitle}>Rutas disponibles</Text>
        {!isPending && !isError && (
          <Text style={styles.resultsCount}>{filtered.length} {filtered.length === 1 ? "resultado" : "resultados"}</Text>
        )}
      </View>

      {isPending ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.centerText}>Cargando rutas...</Text>
        </View>
      ) : isError ? (
        <View style={styles.centered}>
          <MaterialIcons name="error-outline" size={42} color={colors.muted} />
          <Text style={styles.emptyTitle}>No pudimos cargar las rutas</Text>
          <Text style={styles.centerText}>Comprueba tu conexión e inténtalo nuevamente.</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => { void refetch(); }} accessibilityRole="button">
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(route) => route.id}
          refreshing={isRefetching}
          onRefresh={() => { void refetch(); }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <RouteCard
              variant={scheduled ? "scheduled" : "quick"}
              origin={item.origin}
              destination={item.destination}
              onPress={() => openRoute(item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="alt-route" size={42} color={colors.primary} />
              <Text style={styles.emptyTitle}>
                {hasFilters ? "No hay rutas con esa combinación" : "No hay rutas disponibles"}
              </Text>
              <Text style={styles.centerText}>
                {hasFilters ? "Puedes cambiar las ciudades o ver todas las rutas." : "Vuelve a consultar cuando existan nuevas rutas."}
              </Text>
              {hasFilters && (
                <TouchableOpacity onPress={reset} accessibilityRole="button" style={styles.retryButton}>
                  <Text style={styles.retryText}>Ver todas las rutas</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.light },
  resultsTitleRow: { paddingTop: 12, paddingBottom: 12, paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  resultsTitle: { color: colors.dark, fontSize: 15, fontWeight: "700" },
  resultsCount: { color: colors.muted, fontSize: 12 },
  listContent: { paddingHorizontal: 12, paddingBottom: 32, flexGrow: 1 },
  separator: { height: 12 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: 22, gap: 8 },
  centerText: { color: colors.muted, fontSize: 13, textAlign: "center", lineHeight: 18 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 9 },
  emptyTitle: { color: colors.dark, fontWeight: "700", fontSize: 16, textAlign: "center" },
  retryButton: { minHeight: 44, paddingHorizontal: 22, backgroundColor: colors.primary, borderRadius: 12, marginTop: 8, alignItems: "center", justifyContent: "center" },
  retryText: { color: colors.white, fontWeight: "700", fontSize: 14 },
});
