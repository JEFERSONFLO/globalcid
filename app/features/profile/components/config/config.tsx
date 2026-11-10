// GLOBALCID_PROFILE_V5
import CustomAlert from "@/components/CustomAlert";
import ProfileSettingsCard, { SettingsItem } from "../common/ProfileSettingsCard";
import { useDriverMode } from "@/context/DriverModeContext";
import { getDriverModeDecision } from "@/features/profile/driverMode/driverModeDecision";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, View } from "react-native";
import { useValidStatusDriver } from "../../hooks/useDriverStatus";

export default function Config() {
  const { setIsDriverMode } = useDriverMode();
  const { isFetching, refetch } = useValidStatusDriver();

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertButtons, setAlertButtons] = useState<
    { text: string; onPress?: () => void }[]
  >([]);

  const toggleMode = async () => {
    try {
      const result = await refetch();
      if (result.error) throw result.error;

      const decision = getDriverModeDecision(result.data);

      if (decision.type === "dashboard") {
        await setIsDriverMode(true);
        router.replace("/(tabs)/mod/driver/dashboard/dashboard");
        return;
      }

      await setIsDriverMode(false);

      // La cuenta pendiente o rechazada puede consultar y corregir documentos
      // sin activar el panel de conduccion.
      if (decision.type === "verification") {
        router.push("/mod/config/Verification/VerificationScreen");
        return;
      }

      if (decision.type === "registration") {
        router.push({
          pathname: "/register/driver-account/registerAccountDriver",
          params: { stepsItem: decision.step },
        });
        return;
      }

      showAlert(decision.title, decision.message);
    } catch {
      await setIsDriverMode(false);
      showAlert(
        "Error",
        "Ocurrió un error al intentar cambiar el modo conductor."
      );
    }
  };

  const showAlert = (title: string, message: string) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertButtons([
      { text: "Aceptar", onPress: () => setAlertVisible(false) },
    ]);
    setAlertVisible(true);
  };

  const configItems: SettingsItem[] = [
    {
      icon: "car-sport-outline",
      label: "Modo conductor",
      onPress: toggleMode,
    },
    {
      icon: "lock-closed-outline",
      label: "Seguridad",
      onPress: () => router.push("/config/security/Security"),
    },
  ];

  return (
    <>
      <ProfileSettingsCard title="Configuración" items={configItems} />

      {/* Loader modal */}
      <Modal visible={isFetching} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color="#007bff" />
            <Text style={{ marginTop: 10 }}>Cargando...</Text>
          </View>
        </View>
      </Modal>

      {/* Custom Alert */}
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        buttons={alertButtons}
        onClose={() => setAlertVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  loaderBox: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },
});
