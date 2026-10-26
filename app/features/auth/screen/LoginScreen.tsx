// GLOBALCID_LOGIN_UX_V7_2
// Login con mejor integración visual entre el bloque morado y el formulario.
import { BrandHero, BRAND } from "@/components/ui/BrandHeader";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LoginForm from "../components/LoginForm";
import { useGoogleAuthFlow } from "../hooks/useGoogleAuthFlow";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { promptAsync, loading, request, error } = useGoogleAuthFlow();
  const googleDisabled = loading || !request;

  const screenHeight = Dimensions.get("screen").height;
  const extraTopSpace = Math.min(100, Math.max(0, Math.round((screenHeight - 500) * 0.38)));
  const extraBeforeBrand = Math.round(extraTopSpace * 0.38);
  const extraAfterBrand = extraTopSpace - extraBeforeBrand;

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <StatusBar backgroundColor={BRAND.gradient[0]} barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          showsVerticalScrollIndicator={false}
        >
          <BrandHero variant="home" style={[styles.hero, { paddingTop: 24 + extraBeforeBrand }]}> 
            <View style={[styles.brandRow, { marginBottom: 20 + extraAfterBrand }]}> 
              <View style={styles.brandIcon}>
                <Ionicons name="navigate" size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.brandName}>GLOBALCID</Text>
            </View>
            <Text style={styles.heroTitle} accessibilityRole="header">Bienvenido de nuevo</Text>
            <Text style={styles.heroSubtitle}>Inicia sesión para continuar tus viajes.</Text>
          </BrandHero>

          <View style={styles.body}>
            <View style={styles.formCard}>
              <LoginForm />
            </View>

            <View style={styles.divider} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View style={styles.dividerLine} />
              <Text style={styles.dividerLabel}>o continúa con</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[styles.googleButton, googleDisabled && styles.googleDisabled]}
              onPress={() => { void promptAsync(); }}
              disabled={googleDisabled}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel="Continuar con Google"
              accessibilityState={{ disabled: googleDisabled, busy: loading }}
            >
              {loading ? (
                <ActivityIndicator size="small" color={BRAND.primary} />
              ) : (
                <FontAwesome name="google" size={19} color="#DB4437" />
              )}
              <Text style={styles.googleText}>{loading ? "Conectando..." : "Continuar con Google"}</Text>
            </TouchableOpacity>
            {!!error && <Text style={styles.googleError} accessibilityRole="alert">No fue posible acceder con Google. Inténtalo de nuevo.</Text>}

            <View style={styles.registerRow}>
              <Text style={styles.registerPrompt}>¿Aún no tienes una cuenta?</Text>
              <TouchableOpacity
                onPress={() => router.push("/register/initialRegister")}
                accessibilityRole="link"
                accessibilityLabel="Crear una cuenta"
                style={styles.registerAction}
              >
                <Text style={styles.registerText}>Regístrate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BRAND.canvas },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 28 },
  hero: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 92,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 20 },
  brandIcon: {
    height: 34,
    width: 34,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: { color: "#FFFFFF", letterSpacing: 1.5, fontSize: 12, fontWeight: "800" },
  heroTitle: { color: "#FFFFFF", fontSize: 26, lineHeight: 32, fontWeight: "800" },
  heroSubtitle: { color: "#F1E8FA", marginTop: 6, fontSize: 14, lineHeight: 21 },
  body: { paddingHorizontal: 16, marginTop: -78 },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: "#ECE5F2",
    shadowColor: "#32134F",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 14,
    shadowOpacity: 0.07,
    elevation: 3,
  },
  divider: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 24, marginBottom: 18 },
  dividerLine: { height: 1, flex: 1, backgroundColor: "#DED7E7" },
  dividerLabel: { color: "#776D83", fontSize: 12 },
  googleButton: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DCD4E6",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 16,
  },
  googleDisabled: { opacity: 0.65 },
  googleText: { color: "#3B2D4B", fontSize: 15, fontWeight: "600" },
  googleError: { color: "#B52B43", marginTop: 8, fontSize: 12, textAlign: "center" },
  registerRow: {
    marginTop: 26,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  registerPrompt: { color: "#6C6175", fontSize: 13 },
  registerAction: { minHeight: 44, paddingHorizontal: 4, justifyContent: "center" },
  registerText: { color: BRAND.primary, fontSize: 13, fontWeight: "700" },
});
