// GLOBALCID_PROFILE_FORM_V6_5: secciones claras, scroll integral y teclado.
import { colors } from "@/theme/colors";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export interface ProfileFormProps {
  header: React.ReactNode;
  userData: {
    first_name: string;
    last_name: string;
    dni: string;
    email: string;
    phone: string;
  };
  handleChange: (field: keyof ProfileFormProps["userData"], value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  disabled?: boolean;
}

type ProfileField = keyof ProfileFormProps["userData"];
type FieldErrors = Partial<Record<ProfileField, string>>;
const ORDER: ProfileField[] = ["first_name", "last_name", "dni", "email", "phone"];

function validate(data: ProfileFormProps["userData"]): FieldErrors {
  const errors: FieldErrors = {};
  if (!data.first_name.trim()) errors.first_name = "Ingresa tu nombre.";
  if (!data.last_name.trim()) errors.last_name = "Ingresa tu apellido.";
  if (data.dni.trim() && !/^\d{8}$/.test(data.dni.trim())) {
    errors.dni = "El DNI debe tener 8 dígitos.";
  }
  if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Ingresa un correo válido.";
  }
  return errors;
}

export default function FormProfileEdit({
  header,
  userData,
  handleChange,
  onSubmit,
  loading = false,
  disabled = false,
}: ProfileFormProps) {
  const [focused, setFocused] = useState<ProfileField | null>(null);
  const [touched, setTouched] = useState<Partial<Record<ProfileField, boolean>>>({});
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const fieldRefs = useRef<Partial<Record<ProfileField, View | null>>>({});
  const inputRefs = useRef<Partial<Record<ProfileField, TextInput | null>>>({});
  const activeField = useRef<ProfileField | null>(null);

  const validation = validate(userData);

  // Se mide respecto al contenido completo del ScrollView (incluido el hero).
  // El margen superior mantiene el campo y su etiqueta fuera del teclado.
  const scrollToActive = useCallback(() => {
    const key = activeField.current;
    const parent = contentRef.current;
    const item = key ? fieldRefs.current[key] : null;
    if (!parent || !item) return;
    item.measureLayout(
      parent,
      (_x, y) => scrollRef.current?.scrollTo({ y: Math.max(0, y - 92), animated: true }),
      () => { /* Si el campo se desmontó, no desplazamos nada. */ }
    );
  }, []);

  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
      requestAnimationFrame(scrollToActive);
    });
    const hidden = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => { shown.remove(); hidden.remove(); };
  }, [scrollToActive]);

  const focusField = (key: ProfileField) => {
    activeField.current = key;
    setFocused(key);
    if (keyboardVisible) requestAnimationFrame(scrollToActive);
  };

  const submit = () => {
    setTouched(Object.fromEntries(ORDER.map((key) => [key, true])) as Record<ProfileField, boolean>);
    const firstError = ORDER.find((key) => validation[key]);
    if (firstError) {
      inputRefs.current[firstError]?.focus();
      return;
    }
    Keyboard.dismiss();
    onSubmit();
  };

  const field = (
    key: ProfileField,
    label: string,
    placeholder: string,
    options: {
      keyboardType?: "default" | "email-address" | "number-pad" | "phone-pad";
      maxLength?: number;
      autoCapitalize?: "none" | "words";
      autoComplete?: "email" | "given-name" | "family-name" | "tel" | "off";
    } = {}
  ) => {
    const error = touched[key] ? validation[key] : undefined;
    const isFocused = focused === key;
    const nextIndex = ORDER.indexOf(key) + 1;
    const nextField = ORDER[nextIndex];
    return (
      <View
        ref={(node) => { fieldRefs.current[key] = node; }}
        collapsable={false}
        style={styles.field}
      >
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          ref={(node) => { inputRefs.current[key] = node; }}
          value={userData[key]}
          onChangeText={(value) => handleChange(key, value)}
          onFocus={() => focusField(key)}
          onBlur={() => {
            setFocused((last) => (last === key ? null : last));
            setTouched((previous) => ({ ...previous, [key]: true }));
          }}
          style={[styles.input, isFocused && styles.inputFocused, !!error && styles.inputError]}
          placeholder={placeholder}
          placeholderTextColor="#9A91A6"
          keyboardType={options.keyboardType ?? "default"}
          maxLength={options.maxLength}
          autoCapitalize={options.autoCapitalize ?? "words"}
          autoComplete={options.autoComplete}
          autoCorrect={false}
          returnKeyType={nextField ? "next" : "done"}
          blurOnSubmit={!nextField}
          onSubmitEditing={() => nextField ? inputRefs.current[nextField]?.focus() : Keyboard.dismiss()}
          accessibilityLabel={label}
          accessibilityHint={error}
        />
        {error ? <Text style={styles.errorText} accessibilityRole="alert">{error}</Text> : null}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        showsVerticalScrollIndicator={false}
      >
        <View ref={contentRef} collapsable={false}>
          {header}
          <View style={styles.sections}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} accessibilityRole="header">Datos personales</Text>
              <Text style={styles.sectionHint}>Nombre, apellido y documento de identidad.</Text>
            </View>
            <View style={styles.card}>
              {field("first_name", "Nombre", "Tu nombre", { autoComplete: "given-name" })}
              {field("last_name", "Apellido", "Tu apellido", { autoComplete: "family-name" })}
              {field("dni", "DNI", "8 dígitos", { keyboardType: "number-pad", maxLength: 8, autoCapitalize: "none" })}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} accessibilityRole="header">Datos de contacto</Text>
              <Text style={styles.sectionHint}>Para recibir información sobre tus viajes.</Text>
            </View>
            <View style={styles.card}>
              {field("email", "Correo electrónico", "ejemplo@correo.com", { keyboardType: "email-address", autoCapitalize: "none", autoComplete: "email" })}
              {field("phone", "Teléfono", "Número de contacto", { keyboardType: "phone-pad", autoCapitalize: "none", autoComplete: "tel" })}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Se oculta el pie al abrir el teclado: todo el espacio pasa al formulario. */}
      {!keyboardVisible ? (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveButton, (loading || disabled) && styles.saveDisabled]}
            disabled={loading || disabled}
            onPress={submit}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Guardar cambios"
            accessibilityState={{ disabled: loading || disabled, busy: loading }}
          >
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>Guardar cambios</Text>}
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F7F5FA" },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 30 },
  sections: { paddingHorizontal: 16, paddingTop: 22, gap: 12 },
  sectionHeader: { gap: 4, paddingHorizontal: 2 },
  sectionTitle: { fontSize: 17, lineHeight: 23, fontWeight: "700", color: "#31233E" },
  sectionHint: { fontSize: 12, lineHeight: 18, color: "#756B80" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EEE8F3",
    padding: 16,
    gap: 18,
    marginBottom: 10,
    shadowColor: "#2B163D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 5,
    elevation: 1,
  },
  field: { gap: 7 },
  fieldLabel: { fontSize: 13, lineHeight: 18, fontWeight: "600", color: "#433451" },
  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: "#E2DBEA",
    backgroundColor: "#FCFBFD",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#2D213A",
  },
  inputFocused: { borderColor: colors.primary, backgroundColor: "#FFFFFF" },
  inputError: { borderColor: "#C83E56" },
  errorText: { color: "#B52B43", fontSize: 12, lineHeight: 17 },
  footer: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EDE7F1",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveDisabled: { backgroundColor: "#C3A7DA" },
  saveText: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
});
