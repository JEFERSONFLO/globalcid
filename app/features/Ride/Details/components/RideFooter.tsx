// RideFooter.tsx
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { styles } from "../styles/styles";
import { colors } from "@/theme/colors";

type Props = {
  onContactDriver: () => void;
  onCancelRide: () => void;
};

const RideFooter = ({ onContactDriver, onCancelRide }: Props) => {
  return (
    <View style={styles.footer}>
      <TouchableOpacity style={styles.contactButton} onPress={onContactDriver}>
        <Ionicons name="call-outline" size={20} color={colors.white} />
        <Text style={styles.contactButtonText}>Contactar conductor</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelButton} onPress={onCancelRide}>
        <Text style={styles.cancelButtonText}>Cancelar viaje</Text>
      </TouchableOpacity>
    </View>
  );
};

export default RideFooter;
