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

interface Props {
  visible: boolean;
  onClose: () => void;
  passengerSeats: string;
  models: string[];
  selectedModel: string | null;
  onSelect: (model: string) => void;
}

const ModelModal = ({
  visible,
  onClose,
  passengerSeats,
  models,
  selectedModel,
  onSelect,
}: Props) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>
            Modelos para {passengerSeats} asientos
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modelsList}>
          {models.map((model) => (
            <TouchableOpacity
              key={model}
              style={[
                styles.modelItem,
                selectedModel === model && styles.modelItemSelected,
              ]}
              onPress={() => onSelect(model)}
            >
              <Text
                style={[
                  styles.modelText,
                  selectedModel === model && styles.modelTextSelected,
                ]}
              >
                {model}
              </Text>
              {selectedModel === model && (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.confirmButton} onPress={onClose}>
            <Text style={styles.confirmButtonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: { flex: 1, backgroundColor: colors.background },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.cardBackground,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: colors.text },
  closeButton: { padding: 4 },
  modelsList: { flex: 1, padding: 20 },
  modelItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modelItemSelected: {
    backgroundColor: colors.lightPurple,
    borderColor: colors.primary,
  },
  modelText: { fontSize: 14, color: colors.text },
  modelTextSelected: { color: colors.primary, fontWeight: "600" },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.cardBackground,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmButtonText: { color: colors.white, fontWeight: "600", fontSize: 16 },
});

export default ModelModal;
