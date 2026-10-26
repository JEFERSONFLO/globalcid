import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { overlay } from "@/theme/overlay";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet
} from "react-native";
import Info from "../components/Info/Info";
import InfoVehicle from "../components/Info/InfoVehicle";
import Footer from "../components/footer/footer";
import { useDriver } from "../hooks/useDriver";
const { width } = Dimensions.get("window");
export default function DriverDetailScreen() {
  const { id, route, origin, destination } = useLocalSearchParams();

  const routeId = String(route);
  const originStr = String(origin);
  const destinationStr = String(destination);
  const { driver, loading, errorMessage } = useDriver(id as string);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAlert, setShowAlert] = useState(true);

  return (
    <>
      <ScrollView
        style={styles.wrapper}
        contentContainerStyle={styles.container}
      >
        {/* Encabezado modernizado */}
        <Header
          title="Detalle del Conductor"
          onBackPress={() => router.back()}
        />

        {/* Tarjeta de perfil mejorada */}
        <Info driver={driver} isLoading={loading} />
        <InfoVehicle driver={driver} isLoading={loading} />
        <Footer
          driver={driver}
          route={routeId}
          origin={originStr}
          destination={destinationStr}
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light,
  },
  wrapper: {
    flex: 1,
  },
  container: {
    paddingBottom: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: overlay.backdrop,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    width: "80%",
  },
  modalText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
});
