import { colors } from "@/theme/colors";
import { AntDesign } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import RegisterForm from "../components/register/RegisterForm";

export const options = {
  headerShown: false,
};

export default function RegisterScreen() {
  return (
    <>
      <StatusBar
        backgroundColor="white"
        barStyle="dark-content"
        translucent={false}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logo}>
                <AntDesign name="user" size={24} color={colors.white} />
              </View>
              <Text style={styles.title}>Regístrate</Text>
              <Text style={styles.subtitle}>Completa todos los datos</Text>
            </View>

            {/* Formulario de registro */}
            <RegisterForm />

            {/* Texto "O Regístrate con" */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.orText}>O Regístrate con</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Botones Sociales */}
            <View style={styles.socialContainer}>
              <TouchableOpacity style={[styles.socialButton, styles.googleButton]}>
                <AntDesign name="google" size={20} color={colors.white} />
                <Text style={styles.socialText}>Google</Text>
              </TouchableOpacity>
            </View>

            {/* Botón Regresar */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>Regresar</Text>
            </TouchableOpacity>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: colors.white,
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 120,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    width: 70,
    height: 70,
    backgroundColor: colors.primary,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: colors.dark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: colors.muted,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  orText: {
    color: colors.muted,
    fontWeight: "500",
    marginHorizontal: 16,
    fontSize: 14,
  },
  socialContainer: {
    marginBottom: 32,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  googleButton: {
    backgroundColor: colors.error,
  },
  socialText: {
    marginLeft: 12,
    fontWeight: "bold",
    color: colors.white,
    fontSize: 16,
  },
  backButton: {
    marginTop: 24,
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  backButtonText: {
    color: colors.primary,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
});
