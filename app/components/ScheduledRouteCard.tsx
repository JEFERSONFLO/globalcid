import RouteCard from "@/components/routes/RouteCard";
import type { Route } from "@/features/routes/types/Route";

type ScheduledRouteCardProps = {
  route: Route;
  onPress?: () => void;
};

/** Adaptador para mantener compatibilidad; diseño único de RouteCard. */
export default function ScheduledRouteCard({ route, onPress }: ScheduledRouteCardProps) {
  return (
    <RouteCard
      origin={route.origin}
      destination={route.destination}
      variant="scheduled"
      onPress={onPress}
    />
  );
}
