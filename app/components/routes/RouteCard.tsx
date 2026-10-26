import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type RouteCardProps = {
  origin: string;
  destination: string;
  /** El texto de la etiqueta lo determina la variante, no la pantalla. */
  variant?: "quick" | "scheduled";
  /** Solo para usos heredados que necesiten una etiqueta personalizada. */
  label?: string;
  date?: string;
  seats?: number;
  onPress?: () => void;
};

export default function RouteCard({
  origin,
  destination,
  variant = "quick",
  label,
  date,
  seats,
  onPress,
}: RouteCardProps) {
  const badgeLabel = label ?? (variant === "scheduled" ? "VIAJE PROGRAMADO" : "RUTA DISPONIBLE");
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.82}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`Ruta de ${origin || "origen desconocido"} a ${destination || "destino desconocido"}`}
    >
      <View style={styles.content}>
        <View style={styles.badge}>
          <Ionicons name="git-compare-outline" size={13} color={colors.primary} />
          <Text style={styles.badgeText}>{badgeLabel}</Text>
        </View>
        <View style={styles.routeRow}>
          <View style={styles.timeline}>
            <View style={styles.startDot} />
            <View style={styles.line} />
            <View style={styles.endDot} />
          </View>
          <View style={styles.locations}>
            <View style={styles.locationLine}>
              <Text numberOfLines={1} style={styles.origin}>{origin || "Origen no especificado"}</Text>
            </View>
            <View style={styles.locationLine}>
              <Text numberOfLines={1} style={styles.destination}>{destination || "Destino no especificado"}</Text>
            </View>
          </View>
        </View>
        {(date || seats !== undefined) && (
          <View style={styles.details}>
            {date ? (
              <View style={styles.detail}>
                <Ionicons name="calendar-outline" size={13} color={colors.muted} />
                <Text style={styles.detailText}>{date}</Text>
              </View>
            ) : null}
            {seats !== undefined ? (
              <View style={styles.detail}>
                <Ionicons name="people-outline" size={13} color={colors.muted} />
                <Text style={styles.detailText}>{seats} asientos</Text>
              </View>
            ) : null}
          </View>
        )}
      </View>
      <View style={styles.arrow}>
        <Ionicons name="chevron-forward" size={20} color={colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 19,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#EBE5F1",
    padding: 16,
    gap: 12,
    shadowColor: "#3E2355",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.045,
    shadowRadius: 9,
    elevation: 1,
  },
  content: { flex: 1, minWidth: 0 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    borderRadius: 8,
    backgroundColor: "#F2ECFA",
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginBottom: 14,
  },
  badgeText: { fontSize: 9, fontWeight: "800", color: colors.primary, letterSpacing: 0.25 },
  routeRow: { flexDirection: "row", alignItems: "center", gap: 13 },
  timeline: { height: 49, width: 12, alignItems: "center", justifyContent: "space-between" },
  startDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: "#3EAD71" },
  endDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: "#EC605A" },
  line: { position: "absolute", top: 13, bottom: 13, width: 2, backgroundColor: "#D5D2DB" },
  locations: { flex: 1, minWidth: 0, justifyContent: "space-between", height: 53 },
  locationLine: { minHeight: 22, justifyContent: "center" },
  origin: { fontSize: 15, fontWeight: "700", color: "#30273B" },
  destination: { fontSize: 13, fontWeight: "500", color: "#77717F" },
  details: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 11 },
  detail: { flexDirection: "row", alignItems: "center", gap: 4 },
  detailText: { fontSize: 12, color: colors.muted },
  arrow: {
    height: 35,
    width: 35,
    borderRadius: 12,
    backgroundColor: "#F4EFF9",
    alignItems: "center",
    justifyContent: "center",
  },
});
