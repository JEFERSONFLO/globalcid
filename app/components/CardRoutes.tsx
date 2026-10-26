import RouteCard from "@/components/routes/RouteCard";

type CardRouteProps = {
  id?: string;
  origin: string;
  destination: string;
  date?: string;
  seats?: number;
  onPress?: () => void;
};

/** Adaptador para mantener compatibilidad; diseño único de RouteCard. */
export default function CardRoute(props: CardRouteProps) {
  return <RouteCard {...props} variant="quick" />;
}
