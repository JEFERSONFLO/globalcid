import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  onPressViewMore: () => void;
}

export default function SectionHeader({ title, subtitle, onPressViewMore }: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <TouchableOpacity
        onPress={onPressViewMore}
        accessibilityRole="button"
        accessibilityLabel={`Ver todas: ${title}`}
        activeOpacity={0.8}
        style={styles.viewMore}
      >
        <Text style={styles.viewMoreText}>Ver más</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  heading: { flex: 1, minWidth: 0 },
  title: { fontSize: 18, lineHeight: 23, fontWeight: "800", color: "#30273B" },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  viewMore: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  viewMoreText: { fontSize: 12, fontWeight: "700", color: colors.primary },
});
