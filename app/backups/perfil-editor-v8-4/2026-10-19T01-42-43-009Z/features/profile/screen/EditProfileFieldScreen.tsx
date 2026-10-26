// GLOBALCID_EDIT_PROFILE_FIELD_V8_2 - Una sola propiedad por actualizacion.
import { BRAND, BrandCompactHeader } from "@/components/ui/BrandHeader";
import { useUpdateUserMe } from "@/features/user/hooks/useUpdateUserMe";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import type { UseDataUpdate } from "@/features/user/types/user.update.dto";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getProfileFieldValue, isEditableProfileField, normalizeProfileField,
  PROFILE_FIELDS, validateProfileField,
} from "../utils/profileFields";

export default function EditProfileFieldScreen() {
  const params = useLocalSearchParams<{ field?: string | string[] }>();
  const fieldParam = Array.isArray(params.field) ? params.field[0] : params.field;
  const field = fieldParam && isEditableProfileField(fieldParam) ? fieldParam : null;
  const { data: user, loading: loadingUser } = useUserMe();
  const { mutate, loading: saving } = useUpdateUserMe();
  const [value, setValue] = useState("");
  const [dirty, setDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");

  const original = field ? normalizeProfileField(field, getProfileFieldValue(user, field)) : "";
  // Al regresar/refrescar datos, no reemplazar una edicion en curso.
  useEffect(() => {
    if (!dirty) setValue(original);
  }, [original, dirty]);

  if (!field) {
    return (
      <SafeAreaView style={styles.root} edges={["bottom"]}>
        <BrandCompactHeader title="Dato no disponible" />
        <Text style={styles.invalid}>Este campo no se puede editar.</Text>
      </SafeAreaView>
    );
  }

  const meta = PROFILE_FIELDS[field];
  const normalized = normalizeProfileField(field, value);
  const validationError = validateProfileField(field, normalized);
  const changed = normalized !== original;
  const canSave = !!user && !loadingUser && changed && !validationError && !saving;

  const submit = async () => {
    setSubmitted(true);
    setApiError("");
    if (!canSave) return;
    try {
      // La API acepta un objeto parcial; nunca se reenvian los otros campos.
      await mutate({ [field]: normalized } as UseDataUpdate);
      router.back();
    } catch {
      setApiError("No se pudo guardar el cambio. Comprueba la conexión e inténtalo otra vez.");
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["bottom"]}>
      <StatusBar backgroundColor={BRAND.gradient[0]} barStyle="light-content" />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <BrandCompactHeader title={meta.title} />
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          <View style={styles.iconCircle}>
            <Ionicons name={meta.icon} size={24} color={BRAND.primary} />
          </View>
          <Text style={styles.title} accessibilityRole="header">{meta.label}</Text>
          <Text style={styles.description}>{meta.description}</Text>
          <View style={styles.card}>
            <Text style={styles.inputLabel}>{meta.label}</Text>
            <TextInput
              style={[styles.input, (dirty || submitted) && validationError && styles.inputError]}
              value={value}
              onChangeText={(text) => { setDirty(true); setValue(text); setApiError(""); }}
              placeholder={meta.placeholder}
              placeholderTextColor="#958AA1"
              keyboardType={meta.keyboardType}
              maxLength={meta.maxLength}
              autoCapitalize={meta.autoCapitalize}
              autoComplete={meta.autoComplete}
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => { void submit(); }}
              accessibilityLabel={meta.label}
              editable={!saving && !!user && !loadingUser}
            />
            {(dirty || submitted) && validationError ? <Text style={styles.validation} accessibilityRole="alert">{validationError}</Text> : null}
            {!!apiError && <Text style={styles.validation} accessibilityRole="alert">{apiError}</Text>}
          </View>
          {loadingUser && !user ? <ActivityIndicator color={BRAND.primary} style={styles.activity} /> : null}
          <Text style={styles.tip}>Solo se actualizará este dato.</Text>
          <TouchableOpacity
            style={[styles.saveButton, !canSave && styles.saveDisabled]}
            disabled={!canSave}
            onPress={() => { void submit(); }}
            accessibilityRole="button"
            accessibilityLabel="Guardar cambio"
            accessibilityState={{ disabled: !canSave, busy: saving }}
            activeOpacity={0.8}
          >
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>Guardar cambio</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BRAND.canvas },
  fill: { flex: 1 },
  content: { flexGrow: 1, padding: 20, paddingBottom: 34 },
  iconCircle: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#EEE2F7", justifyContent: "center", alignItems: "center", marginTop: 14 },
  title: { fontSize: 23, fontWeight: "700", color: "#352642", marginTop: 16 },
  description: { fontSize: 14, lineHeight: 21, color: "#71667B", marginTop: 6, marginBottom: 22 },
  card: { padding: 18, borderRadius: 20, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#ECE6F2" },
  inputLabel: { fontSize: 13, fontWeight: "600", color: "#493750", marginBottom: 10 },
  input: { minHeight: 54, borderWidth: 1.5, borderColor: "#DCD4E5", borderRadius: 13, backgroundColor: "#FFFFFF", paddingHorizontal: 14, fontSize: 16, color: "#352642" },
  inputError: { borderColor: "#C73855" },
  validation: { marginTop: 10, color: "#B82747", fontSize: 12, lineHeight: 17 },
  activity: { marginTop: 20 },
  tip: { marginTop: 16, textAlign: "center", fontSize: 12, color: "#7F758B" },
  saveButton: { minHeight: 52, marginTop: 25, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: BRAND.primary },
  saveDisabled: { backgroundColor: "#BDA0D7" },
  saveText: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
  invalid: { margin: 24, color: "#382947", fontSize: 15 },
});
