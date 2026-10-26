import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Props {
  visible: boolean;
  onClose: () => void;
  seatNames: string[];
  onChangeName: (index: number, value: string) => void;
  onSave: () => void;
}

const NamingModal = ({
  visible,
  onClose,
  seatNames,
  onChangeName,
  onSave,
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
          <Text style={styles.modalTitle}>Nombra tus asientos</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modelsList}>
          {seatNames.map((name, index) => (
            <View key={index} style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Asiento {index + 1}</Text>
              <TextInput
                style={styles.input}
                placeholder={`Nombre asiento ${index + 1}`}
                placeholderTextColor={colors.muted}
                value={name}
                onChangeText={(text) => onChangeName(index, text)}
              />
            </View>
          ))}
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.confirmButton} onPress={onSave}>
            <Text style={styles.confirmButtonText}>Guardar</Text>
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
  inputContainer: { flexDirection: "column", gap: 12, marginBottom: 16 },
  input: {
    width: "100%",
    padding: 16,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  inputLabel: { fontSize: 14, color: colors.muted },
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

export default NamingModal;
