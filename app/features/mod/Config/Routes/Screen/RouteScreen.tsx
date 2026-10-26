import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import WaitingPointsModal from "../components/WaitingPointsModal";
import { RoutePreferredService, RouteService } from "../service/routes.service";

type Route = {
  id: string;
  name: string;
  isPreferred: boolean;
};

const VehicleRoutesScreen = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [currentDefaultRoute, setCurrentDefaultRoute] = useState<string | null>(
    null
  );
  const [waitingPointsModalVisible, setWaitingPointsModalVisible] =
    useState(false);
  const [selectedRouteForPoints, setSelectedRouteForPoints] =
    useState<Route | null>(null);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const data = await RouteService();
        const mappedRoutes: Route[] = data.map((item: any) => ({
          id: item.route.id,
          name: item.route.name,
          isPreferred: item.isPreferred || false,
        }));
        setRoutes(mappedRoutes);

        const defaultRoute = mappedRoutes.find((r) => r.isPreferred);
        if (defaultRoute) {
          setSelectedRoute(defaultRoute.id);
          setCurrentDefaultRoute(defaultRoute.id);
        }
      } catch (e) {
        console.error("Error fetching routes:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  const handleConfirmPreferredRoute = async () => {
    if (!selectedRoute) return;

    try {
      // 1. Asigna la ruta como preferida
      await RoutePreferredService({ id: selectedRoute });
      setCurrentDefaultRoute(selectedRoute);

      // 2. Guarda la ruta seleccionada para los puntos
      const selected = routes.find((r) => r.id === selectedRoute);
      setSelectedRouteForPoints(selected || null);

      // 3. Abre el modal obligatorio
      setWaitingPointsModalVisible(true);
    } catch (e) {
      console.error("Error al establecer ruta preferida:", e);
    }
  };


  const renderRouteItem = (route: Route) => (
    <View style={styles.routeItemContainer}>
      <TouchableOpacity
        style={[
          styles.routeItem,
          selectedRoute === route.id && styles.routeItemSelected,
        ]}
        onPress={() => setSelectedRoute(route.id)}
      >
        <View style={styles.routeContent}>
          <View
            style={[
              styles.radioOuter,
              selectedRoute === route.id && styles.radioOuterSelected,
            ]}
          >
            {selectedRoute === route.id && <View style={styles.radioInner} />}
          </View>
          <View style={styles.routeInfo}>
            <Text style={styles.routeName}>{route.name}</Text>
            {currentDefaultRoute === route.id && (
              <View style={styles.defaultTag}>
                <Text style={styles.defaultTagText}>
                  ⭐ Ruta Preferida Actual
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.waitingPointsButton}
        onPress={() => {
          setSelectedRouteForPoints(route);
          setWaitingPointsModalVisible(true);
        }}
      >
        <Text style={styles.waitingPointsButtonText}>📍 Puntos de Espera</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading)
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );

  return (
    <>
      <StatusBar
        backgroundColor={colors.white}
        barStyle="dark-content"
        translucent={false}
      />
      <Header
        title="Rutas del Vehículo"
        subtitle="Selecciona tu ruta por defecto"
        showBackButton
        onBackPress={() => router.back()}
        white
      />

      <View style={styles.container}>
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Selecciona la ruta que usarás por defecto. Esta será la ruta
            principal para tus viajes.
          </Text>
        </View>

        <View style={styles.listContainer}>
          {routes.map((r) => (
            <View key={r.id}>{renderRouteItem(r)}</View>
          ))}
        </View>

        {currentDefaultRoute && selectedRoute !== currentDefaultRoute && (
          <View style={styles.changeNotice}>
            <Text style={styles.changeNoticeText}>
              ⚠️ La ruta preferida actual será reemplazada
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.confirmButton,
            !selectedRoute && styles.confirmButtonDisabled,
          ]}
          disabled={!selectedRoute}
          onPress={handleConfirmPreferredRoute}
        >
          <Text style={styles.confirmButtonText}>
            {selectedRoute === currentDefaultRoute
              ? "Mantener Ruta Preferida"
              : "Establecer como Ruta Preferida"}
          </Text>
        </TouchableOpacity>
      </View>

      <WaitingPointsModal
        visible={waitingPointsModalVisible}
        route={selectedRouteForPoints}
        onClose={() => setWaitingPointsModalVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 16 },
  infoCard: {
    backgroundColor: colors.lightPurple,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  infoText: { fontSize: 14, color: colors.dark, textAlign: "center" },
  listContainer: { paddingBottom: 20 },
  routeItemContainer: { marginBottom: 12 },
  routeItem: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomEndRadius: 0,
    borderBottomStartRadius: 0,
  },
  routeItemSelected: {
    backgroundColor: colors.lightPurple,
    borderColor: colors.primary,
  },
  routeContent: { flexDirection: "row", alignItems: "center" },
  routeInfo: { flex: 1, marginLeft: 12 },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.mediumGray,
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterSelected: { borderColor: colors.primary },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  routeName: { fontSize: 16, color: colors.text, fontWeight: "500" },
  defaultTag: {
    backgroundColor: colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  defaultTagText: { color: colors.dark, fontSize: 12, fontWeight: "bold" },
  waitingPointsButton: {
    backgroundColor: colors.secondary,
    padding: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    alignItems: "center",
    marginTop: -4,
  },
  waitingPointsButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  changeNotice: {
    backgroundColor: colors.warning,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  changeNoticeText: {
    fontSize: 14,
    color: colors.dark,
    textAlign: "center",
    fontWeight: "500",
  },
  confirmButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmButtonDisabled: { backgroundColor: colors.mediumGray, opacity: 0.6 },
  confirmButtonText: { color: colors.white, fontSize: 16, fontWeight: "bold" },
});

export default VehicleRoutesScreen;
