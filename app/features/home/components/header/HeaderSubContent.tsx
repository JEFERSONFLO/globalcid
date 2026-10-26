import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Score from "./Score";

/** Resumen del score: sin menú desplegable ni opciones de créditos. */
export default function HeaderSubcontent() {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons name="star" size={23} color="#F0A900" />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>TU SCORE</Text>
        <Text style={styles.description}>Tu puntuación actual</Text>
      </View>
      <Score />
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
    marginTop: 23,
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
    justifyContent: "center",
    alignItems: "center",
  },
  copy: { flex: 1, minWidth: 0 },
  label: { color: colors.primary, fontWeight: "800", fontSize: 11, letterSpacing: 1 },
  description: { color: colors.muted, fontSize: 12, marginTop: 4 },
});
