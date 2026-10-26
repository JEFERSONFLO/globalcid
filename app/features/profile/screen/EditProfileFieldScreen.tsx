// GLOBALCID_EDIT_PROFILE_FIELD_V8_6
// Editor individual minimalista, con la paleta oficial de GLOBALCID.
import { BRAND } from "@/components/ui/BrandHeader";
import { useUpdateUserMe } from "@/features/user/hooks/useUpdateUserMe";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import type { UseDataUpdate } from "@/features/user/types/user.update.dto";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getProfileFieldValue,
  isEditableProfileField,
  normalizeProfileField,
  PROFILE_FIELDS,
  validateProfileField,
} from "../utils/profileFields";

const THEME = {
  background: BRAND.canvas,
  foreground: "#382943",
  muted: "#72657D",
  input: "#F0EBF5",
  inputText: "#382943",
  placeholder: "#8D8199",
  primary: BRAND.primary,
  disabled: "#A994BB",
  error: "#CB3751",
  clear: "#91849C",
};

export default function EditProfileFieldScreen() {
  const params = useLocalSearchParams<{ field?: string | string[] }>();
  const key = Array.isArray(params.field) ? params.field[0] : params.field;
  const field = key && isEditableProfileField(key) ? key : null;

  const { data: user, loading: loadingUser } = useUserMe();
  const { mutate, loading: saving } = useUpdateUserMe();
  const [value, setValue] = useState("");
  const [dirty, setDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const focusedOnce = useRef(false);

  const meta = field ? PROFILE_FIELDS[field] : null;
  const original = field ? normalizeProfileField(field, getProfileFieldValue(user, field)) : "";
  const normalized = field ? normalizeProfileField(field, value) : "";
  const validationError = field ? validateProfileField(field, normalized) : null;
  const changed = normalized !== original;
  const canSave = !!field && !!user && !loadingUser && changed && !validationError && !saving;

  useEffect(() => {
    if (!dirty) setValue(original);
  }, [original, dirty]);

  useEffect(() => {
    if (field && user && !loadingUser && !focusedOnce.current) {
      focusedOnce.current = true;
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [field, user, loadingUser]);

  const handleCancel = () => {
    Keyboard.dismiss();
    router.back();
  };

  const handleSave = async () => {
    setSubmitted(true);
    setApiError("");
    if (!field || !canSave) return;
    try {
      await mutate({ [field]: normalized } as UseDataUpdate);
      Keyboard.dismiss();
      router.back();
    } catch {
      setApiError("No se pudo guardar el cambio. Inténtalo otra vez.");
    }
  };

  if (!meta) {
    return (
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />
        <View style={styles.invalidWrap}>
          <Text style={styles.title}>Campo no disponible</Text>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.cancelText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={handleCancel}
            disabled={saving}
            style={styles.topAction}
            accessibilityRole="button"
            accessibilityLabel="Cancelar"
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => { void handleSave(); }}
            disabled={!canSave}
            style={styles.topAction}
            accessibilityRole="button"
            accessibilityLabel="Guardar"
            accessibilityState={{ disabled: !canSave, busy: saving }}
          >
            {saving ? (
              <ActivityIndicator color={THEME.primary} size="small" />
            ) : (
              <Text style={[styles.saveText, !canSave && styles.saveDisabled]}>Guardar</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{meta.label}</Text>
          <Text style={styles.description}>{meta.description}</Text>

          <View style={[styles.inputWrap, focused && styles.inputWrapFocused, (dirty || submitted) && validationError && styles.inputWrapError]}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={value}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChangeText={(text) => {
                setDirty(true);
                setValue(text);
                setApiError("");
              }}
              placeholder={meta.placeholder}
              placeholderTextColor={THEME.placeholder}
              keyboardType={meta.keyboardType}
              maxLength={meta.maxLength}
              autoCapitalize={meta.autoCapitalize}
              autoComplete={meta.autoComplete}
              autoCorrect={false}
              selectionColor={THEME.primary}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
              accessibilityLabel={meta.label}
              editable={!saving && !!user && !loadingUser}
            />

            {value.length > 0 && !saving && (
              <TouchableOpacity
                onPress={() => {
                  setDirty(true);
                  setValue("");
                  setApiError("");
                  inputRef.current?.focus();
                }}
                style={styles.clearButton}
                accessibilityRole="button"
                accessibilityLabel={"Borrar " + meta.label.toLowerCase()}
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={18} color={THEME.clear} />
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.counter}>{value.length}/{meta.maxLength}</Text>

          {(dirty || submitted) && !!validationError && (
            <Text style={styles.errorText} accessibilityRole="alert">{validationError}</Text>
          )}
          {!!apiError && <Text style={styles.errorText} accessibilityRole="alert">{apiError}</Text>}
          {loadingUser && !user && <ActivityIndicator color={THEME.primary} style={styles.loader} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: THEME.background },
  flex: { flex: 1 },
  topBar: {
    minHeight: 54,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topAction: {
    minHeight: 44,
    minWidth: 76,
    justifyContent: "center",
  },
  cancelText: {
    color: THEME.foreground,
    fontSize: 16,
    fontWeight: "500",
  },
  saveText: {
    color: THEME.primary,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "right",
  },
  saveDisabled: {
    color: THEME.disabled,
  },
  content: {
    paddingHorizontal: 14,
    paddingTop: 28,
    paddingBottom: 28,
  },
  title: {
    color: THEME.foreground,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "800",
  },
  description: {
    color: THEME.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 18,
  },
  inputWrap: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: THEME.input,
    borderWidth: 1,
    borderColor: "#E2D8EA",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    paddingRight: 8,
  },
  inputWrapFocused: {
    borderColor: THEME.primary,
  },
  inputWrapError: {
    borderColor: THEME.error,
  },
  input: {
    flex: 1,
    minHeight: 50,
    color: THEME.inputText,
    fontSize: 16,
    paddingVertical: 10,
  },
  clearButton: {
    width: 34,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  counter: {
    marginTop: 8,
    textAlign: "right",
    color: THEME.muted,
    fontSize: 12,
  },
  errorText: {
    marginTop: 10,
    color: THEME.error,
    fontSize: 13,
    lineHeight: 18,
  },
  loader: { marginTop: 14 },
  invalidWrap: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 40,
  },
});
