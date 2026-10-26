import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

import { router } from "expo-router";
import { TripResponse } from "../interfaces/TripDetails.interface";
import { styles } from "../styles/styles";

interface HeaderInterface {
  currentTrip: TripResponse;
}

const Header = ({ currentTrip }: HeaderInterface) => {
  const handleBack = () => {
    if (router.canGoBack()) router.back();
  };

  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={handleBack} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color={colors.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Detalles del Viaje</Text>
      <Text style={styles.tripIdHeader}>#{currentTrip.tripNumber}</Text>
    </View>
  );
};

export default Header;
