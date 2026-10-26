// GLOBALCID_PROFILE_OVERVIEW_V8_2 - Lista de datos; edicion individual por campo.
import { BrandHero, BRAND } from "@/components/ui/BrandHeader";
import { useAvatarPicker } from "@/features/user/hooks/useAvatarPicker";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AvatarProfileEdit from "../components/EditProfile/Avatar/AvatarProfileEdit";
import ModalAvatar from "../components/EditProfile/Avatar/modal/ModalAvatar";
import {
  CONTACT_FIELDS,
  getProfileFieldPreview,
  PERSONAL_FIELDS,
  PROFILE_FIELDS,
  type EditableProfileField,
} from "../utils/profileFields";

export default function EditProfileScreen() {
  const { data: user, loading } = useUserMe();
  const {
    profileImage, setShowPhotoModal, showPhotoModal,
    handlePhotoOption, initials, avatarBgColor,
  } = useAvatarPicker();

  const goToField = (field: EditableProfileField) => {
    router.push({ pathname: "/User/profile/edit/[field]", params: { field } });
  };

  const fieldRow = (field: EditableProfileField, index: number, total: number) => {
    const config = PROFILE_FIELDS[field];
    const preview = getProfileFieldPreview(user, field);
    const missing = !preview || preview === "Sin registrar";
    return (
      <TouchableOpacity
        key={field}
        onPress={() => goToField(field)}
        accessibilityRole="button"
        accessibilityLabel={`${config.label}: ${preview}. Editar`}
        activeOpacity={0.7}
        style={[styles.fieldRow, index < total - 1 && styles.rowDivider]}
      >
        <View style={styles.fieldIcon}>
          <Ionicons name={config.icon} size={19} color={BRAND.primary} />
        </View>
        <View style={styles.fieldInfo}>
          <Text style={styles.fieldLabel}>{config.label}</Text>
          <Text style={[styles.fieldValue, missing && styles.missing]} numberOfLines={1}>{preview}</Text>
        </View>
        <Ionicons name="chevron-forward" size={19} color="#9586A4" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={["bottom"]}>
      <StatusBar backgroundColor={BRAND.gradient[0]} barStyle="light-content" translucent={false} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <BrandHero variant="home" style={styles.hero}>
          <View style={styles.heading}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Volver a Mi perfil">
              <Ionicons name="arrow-back" size={21} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headingText}>
              <Text style={styles.title} accessibilityRole="header">Editar perfil</Text>
              <Text style={styles.subtitle}>Selecciona el dato que deseas cambiar</Text>
            </View>
          </View>
          <View style={styles.photoRow}>
            <AvatarProfileEdit
              setShowPhotoModal={setShowPhotoModal}
              profileImage={profileImage}
              initials={initials}
              avatarBgColor={avatarBgColor}
            />
          </View>
        </BrandHero>

        <View style={styles.content}>
          <Text style={styles.sectionTitle} accessibilityRole="header">Datos personales</Text>
          <View style={styles.card}>
            {PERSONAL_FIELDS.map((field, i) => fieldRow(field, i, PERSONAL_FIELDS.length))}
          </View>

          <Text style={[styles.sectionTitle, styles.secondTitle]} accessibilityRole="header">Datos de contacto</Text>
          <View style={styles.card}>
            {CONTACT_FIELDS.map((field, i) => fieldRow(field, i, CONTACT_FIELDS.length))}
          </View>
          {loading && !user ? <Text style={styles.loadingText}>Cargando tus datos…</Text> : null}
          <Text style={styles.help}>Pulsa cualquier dato para editarlo por separado.</Text>
        </View>
      </ScrollView>
      <ModalAvatar
        showPhotoModal={showPhotoModal}
        setShowPhotoModal={setShowPhotoModal}
        handlePhotoOption={handlePhotoOption}
        profileImage={profileImage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BRAND.canvas },
  scrollContent: { paddingBottom: 32 },
  hero: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 20 },
  heading: { flexDirection: "row", alignItems: "center", gap: 12 },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(25,9,45,0.28)", alignItems: "center", justifyContent: "center" },
  headingText: { flex: 1, minWidth: 0 },
  title: { fontSize: 22, fontWeight: "700", color: "#FFFFFF" },
  subtitle: { fontSize: 12, color: "#F0E4F9", marginTop: 2 },
  photoRow: { marginTop: 16 },
  content: { paddingHorizontal: 16, paddingTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#382947", marginBottom: 10 },
  secondTitle: { marginTop: 22 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 20, paddingHorizontal: 14, borderWidth: 1, borderColor: "#ECE5F2", overflow: "hidden" },
  fieldRow: { minHeight: 74, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#E7E0ED" },
  fieldIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: "#F4ECFA", justifyContent: "center", alignItems: "center" },
  fieldInfo: { flex: 1, minWidth: 0, gap: 3 },
  fieldLabel: { fontSize: 12, color: "#71667C", fontWeight: "500" },
  fieldValue: { fontSize: 15, color: "#352541", fontWeight: "600" },
  missing: { color: "#998DA3", fontWeight: "400" },
  help: { marginTop: 18, fontSize: 12, lineHeight: 18, color: "#796F85", textAlign: "center" },
  loadingText: { paddingTop: 12, color: "#796F85", textAlign: "center" },
});
