import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/styles.dashboard";

import CurrentTripCard from "@/components/CurrentTripCard";
import { router } from "expo-router";
import { CurrentTripInterface } from "../../interfaces/currentTrip.interface";

interface CurrentTripProps {
  currentTrip: CurrentTripInterface | null;
}

const CurrentTrip = ({ currentTrip }: CurrentTripProps) => {
  const detail = () => {
    router.push({
      pathname: "/mod/trip/TripDetails",
      params: { id: currentTrip?.trip || currentTrip?.trip },
    });
  };

  return (
    <View style={styles.section}>
      <View style={styles.contentView}>
        <Text style={styles.sectionTitle}>Viaje Actual</Text>
        <TouchableOpacity
          onPress={() => {
            router.push("/(tabs)/mod/driver/model/Model");
          }}
        >
          <Text style={styles.sectionTitle}>Ver asientos</Text>


        </TouchableOpacity>
      </View>
      <CurrentTripCard
        currentTrip={currentTrip}
        onViewDetails={detail}
        onCancel={() => console.log("Cancelar")}
      />
    </View>
  );
};

export default CurrentTrip;
