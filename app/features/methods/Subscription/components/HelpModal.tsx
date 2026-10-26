import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const HELP_CONTENT = [
  {
    title: "Viajes Mensuales",
    description:
      "Número máximo de viajes que puedes realizar cada mes con tu suscripción.",
    icon: "🚗",
  },
  {
    title: "Asientos Totales",
    description:
      "Cantidad total de asientos disponibles que puedes usar durante el mes.",
    icon: "💺",
  },
  {
    title: "Vehículos Compatibles",
    description:
      "La suscripción es válida para autos particulares y vehículos mayores.",
    icon: "🚙",
  },
  {
    title: "Contratos de Carrera",
    description:
      "Acceso completo a todos los contratos de carrera disponibles.",
    icon: "📋",
  },
  {
    title: "Renovación Automática",
    description:
      "La suscripción se renueva automáticamente cada mes hasta que la canceles.",
    icon: "🔄",
  },
  {
    title: "Viajes No Acumulables",
    description: "Los viajes no utilizados no se transfieren al siguiente mes.",
    icon: "📅",
  },
];

type Props = {
  visible: boolean;
  onClose: () => void;
};

const HelpModal = ({ visible, onClose }: Props) => {
  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>¿Qué incluye cada plan?</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            {HELP_CONTENT.map((item, index) => (
              <View key={index} style={styles.helpItem}>
                <View style={styles.helpIconContainer}>
                  <Text style={styles.helpIcon}>{item.icon}</Text>
                </View>
                <View style={styles.helpTextContainer}>
                  <Text style={styles.helpTitle}>{item.title}</Text>
                  <Text style={styles.helpDescription}>{item.description}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity onPress={onClose} style={styles.modalButton}>
              <Text style={styles.modalButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 20,
    width: "100%",
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: colors.text, flex: 1 },
  closeButton: { padding: 4 },
  modalBody: { padding: 20, maxHeight: 400 },
  helpItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  helpIconContainer: { marginRight: 15 },
  helpIcon: { fontSize: 20, width: 30, textAlign: "center" },
  helpTextContainer: { flex: 1 },
  helpTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  helpDescription: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonText: { color: colors.white, fontSize: 16, fontWeight: "bold" },
});

export default HelpModal;
