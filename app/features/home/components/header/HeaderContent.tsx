import { useSocket } from "@/context/WebSocketContext";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HeaderContent() {
  const { data } = useUserMe();
  const { socket } = useSocket();
  const firstName = data?.first_name?.trim();
  const initial = firstName?.slice(0, 1).toUpperCase() || "G";
  const avatarUri = data?.avatar?.trim();

  return (
    <View>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Ionicons name="navigate" size={14} color={colors.white} />
          </View>
          <Text style={styles.brandText}>GLOBALCID</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Abrir mi perfil"
          onPress={() => router.push("/(tabs)/mod/passenger/profile/profile")}
          activeOpacity={0.8}
          style={styles.profileButton}
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <Text style={styles.avatarInitial}>{initial}</Text>
          )}
          <View
            style={[
              styles.profileIndicator,
              { backgroundColor: socket?.connected ? "#37C978" : "#B8B0C2" },
            ]}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.eyebrow}>TU ESPACIO DE VIAJE</Text>
      <Text style={styles.title} numberOfLines={2}>
        {firstName ? `¡Hola, ${firstName}!` : "¡Hola!"}
      </Text>
      <Text style={styles.subtitle}>¿A dónde te gustaría viajar hoy?</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandMark: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  brandText: {
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 2,
    color: colors.white,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.65)",
    backgroundColor: "#DED0EF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarInitial: { color: colors.primary, fontSize: 22, fontWeight: "800" },
  profileIndicator: {
    width: 14,
    height: 14,
    borderRadius: 7,
    position: "absolute",
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: "#8137C7",
  },
  eyebrow: {
    color: "#E9D8FA",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  title: {
    fontSize: 29,
    lineHeight: 36,
    fontWeight: "800",
    color: colors.white,
    marginBottom: 5,
  },
  subtitle: { color: "#F1E7FA", fontSize: 14, lineHeight: 20 },
});
