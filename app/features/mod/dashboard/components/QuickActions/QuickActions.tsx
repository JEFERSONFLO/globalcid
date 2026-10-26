import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/styles.dashboard";
import { router } from "expo-router";

const QuickActions = () => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}> Acciones Rápidas </Text>
      <View style={styles.actionsGrid}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push("/mod/help/Help")}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.light }]}>
            <Ionicons name="help-circle" size={24} color={colors.primary} />
          </View>
          <Text style={styles.actionLabel}> Ayuda </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard}>
          <View style={[styles.actionIcon, { backgroundColor: colors.light }]}>
            <Ionicons name="document-text" size={24} color={colors.primary} />
          </View>
          <Text style={styles.actionLabel}> Reglamento </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push("/mod/config/Config")}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.light }]}>
            <Ionicons name="settings" size={24} color={colors.primary} />
          </View>
          <Text style={styles.actionLabel}> Ajustes </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default QuickActions;
