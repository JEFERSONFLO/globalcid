// GLOBALCID_PROFILE_V5
import type { SettingsItem } from "@/components/SettingsCard";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type { SettingsItem } from "@/components/SettingsCard";

type Props = { title: string; items: SettingsItem[] };

/** Componente visual compartido por Configuración, Soporte y Cuenta. */
export default function ProfileSettingsCard({ title, items }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>
        {items.map((item, index) => {
          const enabled = typeof item.onPress === "function";
          return (
            <TouchableOpacity
              key={`${item.label}-${index}`}
              style={[
                styles.row,
                index !== items.length - 1 && styles.rowDivider,
                item.itemStyle,
              ]}
              onPress={item.onPress}
              disabled={!enabled}
              activeOpacity={0.75}
              accessibilityRole={enabled ? "button" : "text"}
              accessibilityLabel={item.label}
            >
              <View style={styles.iconBox}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={item.iconColor || colors.primary}
                />
              </View>
              <Text style={[styles.rowLabel, item.labelStyle]} numberOfLines={1}>
                {item.label}
              </Text>
              {item.hasNotification && <View style={styles.notificationDot} />}
              {enabled ? (
                <Ionicons name="chevron-forward" size={18} color="#9E92AA" />
              ) : (
                <Text style={styles.soonLabel}>Próximamente</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  sectionTitle: {
    marginLeft: 4,
    fontSize: 16,
    fontWeight: "800",
    color: colors.dark,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    shadowColor: "#331156",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 9,
    elevation: 2,
  },
  row: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 12,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: "#F1EDF5" },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F5ECFC",
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.dark },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  soonLabel: { fontSize: 10, color: "#92849D" },
});
