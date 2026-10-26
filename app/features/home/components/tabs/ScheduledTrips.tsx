import { useRoutes } from "@/features/Schedule/hook/useScheduledRoutes";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import HomeEmptyState from "./HomeEmptyState";
import RouteCard from "@/components/routes/RouteCard";
import SectionHeader from "./SectionHeader";

export default function ScheduleTrip() {
  const { data: routes, error, isLoading, refetch } = useRoutes("RESERVED");
  const handleViewMore = () => router.push("/Routes/ScheduleTrip.routes");
  const scheduledRoutes = routes?.slice(0, 9) ?? [];

  return (
    <View style={styles.container}>
      <SectionHeader
        title="Viajes programados"
        subtitle="Tus próximos viajes en un solo lugar"
        onPressViewMore={handleViewMore}
      />
      {scheduledRoutes.length > 0 ? (
        <View style={styles.list}>
          {scheduledRoutes.map((item) => (
            <RouteCard
              key={item.id}
              origin={item.origin}
              destination={item.destination}
              variant="scheduled"
              onPress={() =>
                router.push({
                  pathname: "/Shedule/InitialScreenSchedule",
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
          icon={error ? "cloud-offline-outline" : "calendar-outline"}
          title={isLoading ? "Cargando viajes" : error ? "No pudimos cargar tus viajes" : "Aún no tienes viajes programados"}
          detail={isLoading ? "Estamos buscando tus próximas rutas" : error ? "Comprueba tu conexión e intenta nuevamente" : "Organiza tu próximo viaje con anticipación"}
          actionText={error ? "Reintentar" : "Programar viaje"}
          onPress={error ? () => { void refetch(); } : handleViewMore}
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
