import { colors } from "@/theme/colors";
import React from "react";
import {
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { styles } from "../styles/styles.register";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (number: string, from: string, until: string) => void;
  placeholder: string;
  title: string;
  documentNumber: string;
  validFrom: string;
  validUntil: string;
  setDocumentNumber: (val: string) => void;
  setValidFrom: (val: string) => void;
  setValidUntil: (val: string) => void;
};

const DocumentNumberModal = ({
  visible,
  onClose,
  onSave,
  placeholder,
  title,
  documentNumber,
  validFrom,
  validUntil,
  setDocumentNumber,
  setValidFrom,
  setValidUntil,
}: Props) => {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.documentNumberModal}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalSubtitle}>{placeholder}</Text>

          <TextInput
            style={styles.documentNumberInput}
            placeholder="Ingresa el número del documento"
            value={documentNumber}
            onChangeText={setDocumentNumber}
            placeholderTextColor={colors.mediumGray}
            autoCapitalize="characters"
          />

          <TextInput
            style={styles.documentNumberInput}
            placeholder="Válido desde (YYYY-MM-DD)"
            value={validFrom}
            onChangeText={setValidFrom}
            placeholderTextColor={colors.mediumGray}
          />

          <TextInput
            style={styles.documentNumberInput}
            placeholder="Válido hasta (YYYY-MM-DD)"
            value={validUntil}
            onChangeText={setValidUntil}
            placeholderTextColor={colors.mediumGray}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalCancelButton} onPress={onClose}>
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modalConfirmButton,
                !documentNumber.trim() && styles.modalConfirmButtonDisabled,
              ]}
              onPress={() => onSave(documentNumber, validFrom, validUntil)}
              disabled={!documentNumber.trim()}
            >
              <Text style={styles.modalConfirmText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
};

export default DocumentNumberModal;
