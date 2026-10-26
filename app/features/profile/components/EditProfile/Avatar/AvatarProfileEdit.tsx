// GLOBALCID_AVATAR_EDIT_V6_4 — mismo lenguaje visual de Mi perfil.
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface AvatarProfileEditProps {
  setShowPhotoModal: (value: boolean) => void;
  profileImage?: string;
  initials: string;
  avatarBgColor: string;
}

export default function AvatarProfileEdit({
  setShowPhotoModal,
  profileImage,
  initials,
}: AvatarProfileEditProps) {
  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.75}
      onPress={() => setShowPhotoModal(true)}
      accessibilityRole="button"
      accessibilityLabel="Cambiar foto de perfil"
      accessibilityHint="Abre las opciones de cámara y galería"
    >
      <View style={styles.avatar}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.image} />
        ) : initials ? (
          <Text style={styles.initials}>{initials}</Text>
        ) : (
          <Ionicons name="person-outline" size={28} color="#FFFFFF" />
        )}
      </View>
      <Text style={styles.title} numberOfLines={1}>Foto de perfil</Text>
      <View style={styles.changeAction}>
        <Ionicons name="camera-outline" size={15} color="#FFFFFF" />
        <Text style={styles.changeText}>Cambiar</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: 62, height: 62, borderRadius: 31 },
  initials: { color: "#FFFFFF", fontSize: 25, fontWeight: "700" },
  title: {
    flex: 1,
    minWidth: 0,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  changeAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  changeText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
});
