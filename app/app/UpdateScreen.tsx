import { useLocalSearchParams } from "expo-router";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function UpdateScreen() {
  const { version, apkUrl } = useLocalSearchParams();

  const handleDownload = () => {
    if (apkUrl) {
      Linking.openURL(apkUrl as string);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>🚀</Text>
          </View>
          <Text style={styles.title}>Actualización Disponible</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionBadgeText}>v{version}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.subtitle}>Nuevas características</Text>
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <Text>✓</Text>
              </View>
              <Text style={styles.featureText}>Mejoras de rendimiento</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <Text>✓</Text>
              </View>
              <Text style={styles.featureText}>Nueva interfaz</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <Text>✓</Text>
              </View>
              <Text style={styles.featureText}>Corrección de errores</Text>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Tamaño aproximado: ~85 MB
            </Text>
            <Text style={styles.infoText}>
              Recomendamos conectarse a WiFi
            </Text>
          </View>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleDownload}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonIcon}>📥</Text>
            <Text style={[styles.buttonText, styles.primaryButtonText]}>
              Descargar Ahora
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              Recordar más tarde
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F2F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: "#F0E6F8",
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  icon: {
    fontSize: 28,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222222",
    marginBottom: 8,
    textAlign: "center",
  },
  versionBadge: {
    backgroundColor: "#7129B8",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  versionBadgeText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  content: {
    marginBottom: 24,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#463657",
    marginBottom: 12,
  },
  featureList: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  featureIcon: {
    width: 24,
    height: 24,
    backgroundColor: "#32CD32",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  featureText: {
    fontSize: 14,
    color: "#666666",
  },
  infoBox: {
    backgroundColor: "#F0F0F0",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#1E90FF",
  },
  infoText: {
    fontSize: 13,
    color: "#757575",
    marginBottom: 4,
  },
  buttonsContainer: {
    gap: 12,
  },
  button: {
    flexDirection: "row",
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#7129B8",
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#DDDDDD",
  },
  buttonIcon: {
    fontSize: 18,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  primaryButtonText: {
    color: "#FFFFFF",
  },
  secondaryButtonText: {
    color: "#666666",
  },
});