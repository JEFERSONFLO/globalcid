import InitialScreenComponent from "@/components/InitialScreenComponent";
import { router } from "expo-router";
import React, { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
export default function InitialScreen() {
  // Después del login, continuar al acceso Android que abrió el usuario.
  useEffect(() => {
    let active = true;
    const continueShortcut = async () => {
      const mode = await AsyncStorage.getItem("globalcidShortcutAfterLogin");
      if (!active || (mode !== "driver" && mode !== "passenger")) return;
      await AsyncStorage.removeItem("globalcidShortcutAfterLogin");
      if (active) router.replace({ pathname: "/", params: { entry: mode } });
    };
    void continueShortcut().catch(() => {});
    return () => { active = false; };
  }, []);
  return (
    <>
      <InitialScreenComponent
        title="GLOBALCID"
        subtitle="Tu transporte confiable"
        buttons={[
          {
            label: "Viajes rápidos",
            iconName: "directions-car",
            onPress: () => router.push("/Routes/QuickReservations.routes"),
          },
          {
            label: "Programar viaje",
            iconName: "schedule",
            onPress: () => router.push("/Routes/ScheduleTrip.routes"),
          },
        ]}
      />
    </>
  );
}
