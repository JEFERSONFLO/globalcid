// GLOBALCID_BUSES_FIX_V10
// Cada opción envía el tipo de viaje y el tipo de vehículo que exige el endpoint.
import InitialScreenComponent from "@/components/InitialScreenComponent";
import type { TravelType, TypeBus } from "@/features/BusesAvailable/types/Bus.type";
import { router, useLocalSearchParams } from "expo-router";
import { Alert } from "react-native";

const single = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] ?? "" : value ?? "";

export default function TypeVehiculo() {
  const params = useLocalSearchParams<{
    id?: string;
    date?: string;
    company?: string;
    origin?: string;
    destination?: string;
  }>();

  const handleTypeBus = (travelType: TravelType, vehicleType: TypeBus) => {
    const id = single(params.id);
    const date = single(params.date);
    const company = single(params.company);
    if (!id || !date || !company) {
      Alert.alert("Faltan datos del viaje", "Vuelve a elegir la empresa y la fecha para continuar.");
      return;
    }
    router.push({
      pathname: "/Shedule/company/BusesAvailable",
      params: {
        id,
        date,
        company,
        origin: single(params.origin),
        destination: single(params.destination),
        typeTrip: travelType,
        typeBus: vehicleType,
      },
    });
  };

  return (
    <InitialScreenComponent
      title="GLOBALCID"
      subtitle="Tu transporte confiable"
      homeVisible={false}
      backVisible={true}
      buttons={[
        {
          label: "Buses",
          iconName: "directions-bus",
          onPress: () => handleTypeBus("standardTrip", "bus"),
        },
        {
          label: "Mini Van",
          iconName: "airport-shuttle",
          onPress: () => handleTypeBus("standardTrip", "minivan"),
        },
        {
          label: "Viajes de turismo",
          iconName: "camera-alt",
          onPress: () => handleTypeBus("tourismTrip", "bus"),
        },
        {
          label: "Excursión de estudio",
          iconName: "school",
          onPress: () => handleTypeBus("studyExcursion", "bus"),
        },
      ]}
    />
  );
}
