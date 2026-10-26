import { useRoutes } from "@/features/Schedule/hook/useScheduledRoutes";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import HomeEmptyState from "./HomeEmptyState";
import RouteCard from "@/components/routes/RouteCard";
import SectionHeader from "./SectionHeader";

export default function QuickReservations() {
  const { data: routes, error, isLoading, refetch } = useRoutes("QUICK");
  const handleViewRoutes = () => router.push("/Routes/QuickReservations.routes");
  const recentRoutes = routes?.slice(0, 9) ?? [];

  return (
    <View style={styles.container}>
      <SectionHeader
        title="Tus rutas recientes"
        subtitle="Continúa tu viaje en un toque"
        onPressViewMore={handleViewRoutes}
      />
      {recentRoutes.length > 0 ? (
        <View style={styles.list}>
          {recentRoutes.map((item) => (
            <RouteCard
              key={item.id}
              origin={item.origin}
              destination={item.destination}
              onPress={() =>
                router.push({
                  pathname: "/driver/AvailableDrivers",
                  params: {
                    id: item.id,
                    origin: item.origin,
                    destination: item.destination,
                  },
                })
              }
            />
          ))}
        </View>
      ) : (
        <HomeEmptyState
          icon={error ? "cloud-offline-outline" : "map-outline"}
          title={isLoading ? "Cargando rutas" : error ? "No pudimos cargar las rutas" : "Explora rutas disponibles"}
          detail={isLoading ? "Estamos preparando tus opciones" : error ? "Comprueba tu conexión e intenta nuevamente" : "Encuentra nuevas rutas y elige tu próximo destino"}
          actionText={error ? "Reintentar" : "Ver rutas"}
          onPress={error ? () => { void refetch(); } : handleViewRoutes}
          loading={isLoading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 1, paddingBottom: 18 },
  list: { gap: 12 },
});
