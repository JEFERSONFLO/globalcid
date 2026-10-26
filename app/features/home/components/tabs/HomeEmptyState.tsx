import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  detail: string;
  actionText: string;
  onPress: () => void;
  loading?: boolean;
};

export default function HomeEmptyState({ icon, title, detail, actionText, onPress, loading }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        {loading ? <ActivityIndicator color={colors.primary} /> : <Ionicons name={icon} size={25} color={colors.primary} />}
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.detail}>{detail}</Text>
      {!loading && (
        <TouchableOpacity style={styles.button} onPress={onPress} accessibilityRole="button">
          <Text style={styles.buttonText}>{actionText}</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EBE5F1",
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: "center",
  },
  iconBox: {
    backgroundColor: "#F2ECFA",
    width: 52,
    height: 52,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: "800", color: "#30273B", textAlign: "center" },
  detail: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: "center", marginTop: 7 },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 18,
  },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 13 },
});
