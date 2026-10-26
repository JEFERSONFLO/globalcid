import Header from "@/components/Header";
import SettingsCard, { SettingsItem } from "@/components/SettingsCard";
import { colors } from "@/theme/colors";
import { router } from "expo-router";
import { StatusBar, StyleSheet, View } from "react-native";

export default function SecurityScreen() {
  const securityItems: SettingsItem[] = [
    {
      icon: "time-outline",
      label: "Historial de sesiones",
      onPress: () => router.push("/config/security/history/SessionHistory"),
      iconColor: "#2196F3",
    },
    {
      icon: "lock-closed-outline",
      label: "Cambiar contraseña",
      onPress: () =>
        router.push("/config/security/ChangePassword/ChangePassword"),
      iconColor: "#FF9800",
    },
  ];

  return (
    <>
      <StatusBar
        backgroundColor={colors.white}
        barStyle="dark-content"
        translucent={false}
      />
      <View style={styles.container}>
        <Header
          title="Seguridad"
          subtitle="Gestiona la seguridad de tu cuenta"
          white={true}
        />
        <SettingsCard
          title="Configuración de seguridad"
          items={securityItems}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    backgroundColor: "#000",
    padding: 24,
    paddingBottom: 32,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  headerSubtitle: {
    color: "#ccc",
    fontSize: 16,
  },
});
