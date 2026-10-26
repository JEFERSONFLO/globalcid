import Header from "@/components/Header"; // Ajusta la ruta según donde tengas el componente
import SettingsCard, { SettingsItem } from "@/components/SettingsCard"; // Ajusta la ruta
import { colors } from "@/theme/colors";
import { router } from "expo-router";
import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

function ConfigScreen() {
  const vehicleSettings: SettingsItem[] = [
    {
      icon: "car-outline",
      label: "Información del Vehículo",
      onPress: () => router.push("/mod/config/info/vehicleInfo"),
      iconColor: colors.primary,
    },
    {
      icon: "map-outline",
      label: "Rutas del Vehículo",
      onPress: () => router.push("/mod/config/routes/Routes"),
      iconColor: colors.info,
    },
  ];

  // Configuración del Conductor
  const driverSettings: SettingsItem[] = [
    {
      icon: "shield-checkmark-outline",
      label: "Verificación de Identidad",
      onPress: () => router.push("/mod/config/Verification/VerificationScreen"),
      iconColor: colors.success,
    },
    {
      icon: "wallet-outline",
      label: "Pagos y Tarifas",
      onPress: () => router.push("/mod/config/payments/Payments"),
      iconColor: colors.info,
    },
  ];
  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Configuración"
        subtitle="Gestiona tu vehículo y perfil"
        showBackButton={true}
        onBackPress={() => router.back()}
        white={true}
      />

      <ScrollView style={styles.container}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>¡Hola, Conductor!</Text>
          <Text style={styles.welcomeSubtitle}>
            Configura tu experiencia de manejo
          </Text>
        </View>

        {/* Configuración del Conductor */}
        <SettingsCard
          title="Configuración del Conductor"
          items={driverSettings}
        />

        {/* Configuración del Vehículo */}
        <SettingsCard
          title="Configuración del Vehículo"
          items={vehicleSettings}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  welcomeSection: {
    backgroundColor: colors.white,
    padding: 20,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: colors.muted,
  },
  appInfo: {
    alignItems: "center",
    padding: 20,
    marginTop: 10,
  },
  appVersion: {
    fontSize: 14,
    color: colors.mediumGray,
    marginBottom: 8,
  },
  appRights: {
    fontSize: 12,
    color: colors.mediumGray,
    textAlign: "center",
  },
});

export default ConfigScreen;
