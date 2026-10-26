import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { styles } from "../styles/styles.register";


const Header = () => (
  <View style={styles.header}>
    <View style={styles.iconContainer}>
      <Ionicons name="document-attach" size={28} color={colors.primary} />
    </View>
    <Text style={styles.title}>Documentación del Vehículo</Text>
    <Text style={styles.subtitle}>
      Sube los documentos requeridos para tu vehículo
    </Text>
  </View>
);

export default Header;
