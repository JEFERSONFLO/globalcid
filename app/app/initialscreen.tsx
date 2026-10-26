import InitialScreenComponent from "@/components/InitialScreenComponent";
import { router } from "expo-router";
import React from "react";
export default function InitialScreen() {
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
