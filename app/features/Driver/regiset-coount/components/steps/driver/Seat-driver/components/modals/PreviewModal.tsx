import SeatsLayout from "@/components/Seats/SeatsLayout";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

interface Props {
  visible: boolean;
  onClose: () => void;
  selectedModel: string | null;
  seatNames: string[]; // 🔹 Ahora recibimos seatNames
}

const PreviewModal = ({ visible, onClose, selectedModel, seatNames }: Props) => {
  // 🔹 Convertimos seatNames en asientos
  const [seats, setSeats] = useState<
    { id: number; seatIndex: number; position: string; isAvailable: boolean }[]
  >([]);

  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);

  useEffect(() => {
    if (seatNames && seatNames.length > 0) {
      const generatedSeats = seatNames.map((name, index) => ({
        id: index + 1,
        seatIndex: index + 1,
        position: name || `Asiento ${index + 1}`, // usa el nombre dado o un fallback
        isAvailable: true, // 🔹 Por defecto disponibles
      }));
      setSeats(generatedSeats);
    }
  }, [seatNames]);

  const toggleSeatSelection = (
    id: number,
    seatIndex: number,
    isAvailable: boolean
  ) => {
    if (!isAvailable) return;
    setSelectedSeats((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* HEADER */}
        <View style={styles.previewHeader}>
          <Text style={styles.previewTitle}>
            Previsualización: {selectedModel}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* CONTENT */}
        <ScrollView contentContainerStyle={styles.previewContent}>
          <Text style={styles.previewText}>Distribución de asientos</Text>

          {/* 🔹 Aquí usamos SeatsLayout */}
          <View style={styles.containerModel}>
            <SeatsLayout
              seats={seats}
              selectedSeats={selectedSeats}
              toggleSeatSelection={toggleSeatSelection}
            />
          </View>
        </ScrollView>

        {/* FOOTER */}
        <View style={styles.previewFooter}>
          <TouchableOpacity style={styles.confirmButton} onPress={onClose}>
            <Text style={styles.confirmButtonText}>Entendido</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: { flex: 1, backgroundColor: colors.background },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: width * 0.04,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.cardBackground,
  },
  previewTitle: {
    fontSize: width * 0.04,
    fontWeight: "600",
    color: colors.text,
    flex: 1,
    flexWrap: "wrap",
  },
  closeButton: { padding: 6 },
  previewContent: {
    alignItems: "center",
    justifyContent: "center",
    padding: width * 0.05,
  },
  previewText: {
    fontSize: width * 0.04,
    fontWeight: "600",
    color: colors.text,
    marginTop: 15,
    marginBottom: 6,
    textAlign: "center",
  },
  previewFooter: {
    padding: width * 0.05,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.cardBackground,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    paddingVertical: height * 0.018,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmButtonText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: width * 0.04,
  },
  containerModel: {
    width: "100%",
    marginTop: 20,
  },
});

export default PreviewModal;
