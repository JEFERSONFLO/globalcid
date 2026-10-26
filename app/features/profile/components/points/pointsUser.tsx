// GLOBALCID_PROFILE_V5
import { useScore } from "@/features/user/hooks/score/useScore";
import { getDisplayedScore } from "@/features/user/score/getDisplayedScore";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

/** Usa el mismo score numérico que se muestra en Inicio. */
export default function PointsUser() {
  const { score, loading, errorMessage } = useScore();
  const value =
    loading && score === null
      ? "…"
      : errorMessage && score === null
        ? "—"
        : getDisplayedScore(score);

  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons name="star" size={23} color="#F0A900" />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>TU SCORE</Text>
        <Text style={styles.description} numberOfLines={2}>
          {errorMessage && score === null
            ? "No disponible por ahora"
            : "Tu puntuación actual"}
        </Text>
      </View>
      <View style={styles.valueRow}>
        <Text style={styles.value} numberOfLines={1}>{value}</Text>
        <Ionicons name="star" size={19} color="#F0A900" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 16,
    marginTop: 24,
    gap: 12,
    shadowColor: "#331156",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.13,
    shadowRadius: 12,
    elevation: 3,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFF5D9",
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1, minWidth: 0 },
  label: { color: colors.primary, fontWeight: "800", fontSize: 11, letterSpacing: 1 },
  description: { color: colors.muted, fontSize: 12, marginTop: 4 },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 3, maxWidth: "40%" },
  value: { fontSize: 26, fontWeight: "800", color: colors.dark },
});
