// GLOBALCID_PROFILE_V6_3_INLINE_EDIT
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const EDIT_PROFILE_ROUTE = "/User/profile/updateProfile" as const;

export default function InfoUser() {
  const { data } = useUserMe();
  const fullName = [data?.first_name?.trim(), data?.last_name?.trim()]
    .filter(Boolean)
    .join(" ");
  const displayName = fullName || "Usuario";
  const initial = fullName ? fullName.charAt(0).toUpperCase() : null;
  const avatarUri = data?.avatar?.trim();
  const email = data?.account?.email?.trim() || "Correo no registrado";

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.avatar} accessible accessibilityLabel="Foto de perfil">
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : initial ? (
            <Text style={styles.avatarInitial}>{initial}</Text>
          ) : (
            <Ionicons name="person-outline" size={28} color={colors.light} />
          )}
        </View>

        <View style={styles.infoColumn}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>{displayName}</Text>

            <TouchableOpacity
              onPress={() => router.push(EDIT_PROFILE_ROUTE)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Editar perfil"
              accessibilityHint="Abre la pantalla para modificar tus datos personales"
              style={styles.inlineEditButton}
            >
              <Ionicons name="create-outline" size={14} color={colors.light} />
              <Text style={styles.inlineEditText}>Editar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.email} numberOfLines={1}>{email}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 6,
    paddingBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    height: 62,
    width: 62,
    borderRadius: 31,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: 62,
    height: 62,
    borderRadius: 31,
  },
  avatarInitial: {
    color: colors.light,
    fontSize: 25,
    fontWeight: "700",
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  name: {
    flex: 1,
    color: colors.light,
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
  },
  email: {
    marginTop: 4,
    color: "rgba(255,255,255,0.86)",
    fontSize: 13,
    lineHeight: 18,
  },
  inlineEditButton: {
    minHeight: 36,
    paddingHorizontal: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  inlineEditText: {
    color: colors.light,
    fontSize: 13,
    fontWeight: "600",
  },
});
