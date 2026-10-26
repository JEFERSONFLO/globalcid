import InitialScreenComponent from "@/components/InitialScreenComponent";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";

export default function InitialScreenSchedule() {
  const { id, origin, destination } = useLocalSearchParams();
  return (
    <>
      <InitialScreenComponent
        title="GLOBALCID"
        subtitle="Tu transporte confiable"
        homeVisible={false}
        backVisible={true}
        buttons={[
          {
            label: "Conductores independientes",
            iconName: "directions-car",
            onPress: () =>
              router.push({
                pathname: "/Shedule/driver/DriverShedule",
                params: { id: id, origin: origin, destination: destination },
              }),
          },
          {
            label: "Conductores de empresas",
            iconName: "apartment",
            onPress: () =>
              router.push({
                pathname: "/Shedule/company/BusComapny",
                params: { id: id, origin: origin, destination: destination },
              }),
          },
        ]}
      />
    </>
  );
}
