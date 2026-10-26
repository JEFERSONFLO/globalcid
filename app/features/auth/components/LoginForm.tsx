// GLOBALCID_LOGIN_FORM_UX_V7
// Presentación nueva: conserva el schema Zod y el hook de autenticación.
import { BRAND } from "@/components/ui/BrandHeader";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { useLogin } from "../hooks/useLogin";
import { loginSchema } from "../types/auth.dto";

type Field = "email" | "password";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<Field | null>(null);
  const [errorField, setErrorField] = useState<Field | null>(null);
  const passwordRef = useRef<TextInput>(null);
  const { handleLogin, loading, errorMessage } = useLogin();

  const onSubmit = async () => {
    if (loading) return;
    const validation = loginSchema.safeParse({ email: email.trim(), password });
    if (!validation.success) {
      const issue = validation.error.issues[0];
      const firstField = issue?.path[0] === "email" ? "email" : "password";
      setErrorField(firstField);
      Toast.show({
        type: "error",
        text1: "Revisa tus datos",
        text2: issue?.message ?? "Datos inválidos",
        position: "top",
      });
      return;
    }
    setErrorField(null);
    await handleLogin(validation.data);
  };

  return (
    <View>
      <View style={styles.field}>
        <Text style={styles.label}>Correo electrónico</Text>
        <View style={[styles.inputBox, focused === "email" && styles.inputFocused, errorField === "email" && styles.inputError]}>
          <Ionicons name="mail-outline" size={19} color={focused === "email" ? BRAND.primary : "#8A7D99"} />
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={(value) => { setEmail(value); setErrorField(null); }}
            onFocus={() => setFocused("email")}
            onBlur={() => setFocused(null)}
            placeholder="correo@ejemplo.com"
            placeholderTextColor="#A199AB"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            accessibilityLabel="Correo electrónico"
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Contraseña</Text>
        <View style={[styles.inputBox, focused === "password" && styles.inputFocused, errorField === "password" && styles.inputError]}>
          <Ionicons name="lock-closed-outline" size={19} color={focused === "password" ? BRAND.primary : "#8A7D99"} />
          <TextInput
            ref={passwordRef}
            style={styles.input}
            value={password}
            onChangeText={(value) => { setPassword(value); setErrorField(null); }}
            onFocus={() => setFocused("password")}
            onBlur={() => setFocused(null)}
            placeholder="Ingresa tu contraseña"
            placeholderTextColor="#A199AB"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={() => { void onSubmit(); }}
            accessibilityLabel="Contraseña"
          />
          <TouchableOpacity
            style={styles.visibilityButton}
            onPress={() => setShowPassword((last) => !last)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#786D85" />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.forgotButton}
        onPress={() => router.push("/RecoverPassword")}
        accessibilityRole="link"
        accessibilityLabel="Recuperar contraseña"
      >
        <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      {!!errorMessage && <Text style={styles.errorText} accessibilityRole="alert">{errorMessage}</Text>}

      <TouchableOpacity
        style={[styles.submit, loading && styles.submitDisabled]}
        disabled={loading}
        onPress={() => { void onSubmit(); }}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel="Iniciar sesión"
        accessibilityState={{ disabled: loading, busy: loading }}
      >
        {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>Iniciar sesión</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 17 },
  label: { fontSize: 13, fontWeight: "700", color: "#3D3049", marginBottom: 8 },
  inputBox: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingLeft: 14,
    paddingRight: 4,
    backgroundColor: "#FCFBFD",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E0DAE8",
  },
  inputFocused: { borderColor: BRAND.primary, backgroundColor: "#FFFFFF", borderWidth: 1.5 },
  inputError: { borderColor: "#C83750" },
  input: { minWidth: 0, flex: 1, minHeight: 50, fontSize: 15, color: "#30223D", paddingVertical: 0 },
  visibilityButton: { height: 48, width: 44, justifyContent: "center", alignItems: "center" },
  forgotButton: { alignSelf: "flex-end", justifyContent: "center", minHeight: 42, marginTop: -5, marginBottom: 7 },
  forgotText: { color: BRAND.primary, fontSize: 13, fontWeight: "600" },
  errorText: { fontSize: 12, lineHeight: 18, color: "#B52B43", marginBottom: 10 },
  submit: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: BRAND.primary,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  submitDisabled: { opacity: 0.7 },
  submitText: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
});
