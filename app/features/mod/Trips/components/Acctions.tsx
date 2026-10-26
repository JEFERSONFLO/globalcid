import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/styles";

interface AcctionsPrps {
  handleCancelTrip: () => void;
  handleStartTrip: () => void;
}

const Acctions = ({ handleCancelTrip, handleStartTrip }: AcctionsPrps) => {
  return (
    <View style={styles.actionsContainer}>
      <TouchableOpacity
        style={[styles.actionButton, styles.cancelButton]}
        onPress={handleCancelTrip}
      >
        <Ionicons name="close-circle" size={22} color={colors.white} />
        <Text style={styles.actionButtonText}>Cancelar Viaje</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, styles.startButton]}
        onPress={handleStartTrip}
      >
        <Ionicons name="play" size={22} color={colors.white} />
        <Text style={styles.actionButtonText}>Iniciar Viaje</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Acctions;
