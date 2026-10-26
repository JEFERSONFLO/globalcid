import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SvgXml } from "react-native-svg";
import { styles } from "../../styles/modal.styles.component";

// =============================
// TIPOS
// =============================
export interface SeatData {
  seatSvgId: string;
  name: string;
}

// =============================
// EXTRACTOR
// =============================
const extractSeatData = (svg: string): {
  seats: string[];
  texts: Record<string, string>;
} => {
  const seatRegex = /<path id="(seat-\d+)"[\s\S]*?>/g;

  const textRegex =
    /<text id="text-(\d+)"[^>]*>(?:[\s\S]*?<tspan[^>]*>)?([\s\S]*?)(?:<\/tspan>)?[\s\S]*?<\/text>/g;

  const seats: string[] = [];
  const texts: Record<string, string> = {};

  let match: RegExpExecArray | null;

  while ((match = seatRegex.exec(svg)) !== null) {
    seats.push(match[1]);
  }

  while ((match = textRegex.exec(svg)) !== null) {
    const index = match[1];
    const value = match[2].trim();
    texts[index] = value;
  }

  return { seats, texts };
};

// =============================
// PROPS
// =============================
interface Props {
  visible: boolean;
  onClose: () => void;
  svgMarkup: string;
  title?: string;
  onChangeSeats?: (seats: SeatData[]) => void;
}

const ModelModal = ({
  visible,
  onClose,
  svgMarkup,
  title,
  onChangeSeats
}: Props) => {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [textMap, setTextMap] = useState<Record<string, string>>({});
  const [inputText, setInputText] = useState("");
  const [seats, setSeats] = useState<string[]>([]);

  useEffect(() => {
    const { seats, texts } = extractSeatData(svgMarkup);

    setSeats(seats);
    setTextMap(texts);

    setSelectedSeat(null);
    setInputText("");
  }, [svgMarkup]);

  // =============================
  // APLICAR CAMBIO (RENOMBRE)
  // =============================
  const handleApplyName = () => {
    if (!selectedSeat) return;

    const index = selectedSeat.split("-")[1];

    setTextMap((prev) => ({
      ...prev,
      [index]: inputText,
    }));
  };

  // =============================
  // GENERAR SVG (FIX REAL)
  // =============================
  const generateUpdatedSvg = () => {
    let updatedSvg = svgMarkup;

    Object.keys(textMap).forEach((index) => {
      const value = textMap[index] || "";

      const regex = new RegExp(
        `<text[^>]*id="text-${index}"[^>]*>[\\s\\S]*?<\\/text>`,
        "g"
      );

      const newText = `
        <text id="text-${index}" alignment-baseline="middle" text-anchor="middle">
          <tspan>${value}</tspan>
        </text>
      `;

      updatedSvg = updatedSvg.replace(regex, newText);
    });

    return updatedSvg;
  };

  // =============================
  // CONFIRMAR (ENVIAR AL PADRE)
  // =============================
  const handleConfirm = () => {
    if (!onChangeSeats) {
      onClose();
      return;
    }

    const result: SeatData[] = seats.map((seatId) => {
      const index = seatId.split("-")[1];

      return {
        seatSvgId: seatId,
        name: textMap[index] || "",
      };
    });

    onChangeSeats(result);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title || "Vista del SVG"}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.contentSvg}>
            <SvgXml
              key={JSON.stringify(textMap)}
              xml={generateUpdatedSvg()}
              width="100%"
              height={300}
            />
          </View>

          {seats.length > 0 && (
            <View style={styles.controlContainer}>
              <ScrollView horizontal>
                {seats.map((seatId) => {
                  const index = seatId.split("-")[1];
                  const name = textMap[index];

                  return (
                    <TouchableOpacity
                      key={seatId}
                      style={[
                        styles.seatButton,
                        selectedSeat === seatId && styles.seatButtonSelected,
                      ]}
                      onPress={() => {
                        setSelectedSeat(seatId);
                        setInputText(name || "");
                      }}
                    >
                      <Text style={{ color: "black" }}>
                        {name || seatId}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {selectedSeat && (
                <>
                  <TextInput
                    value={inputText}
                    onChangeText={setInputText}
                    style={styles.input}
                    placeholder="Nombre del asiento"
                  />

                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={handleApplyName}
                  >
                    <Text style={styles.confirmButtonText}>
                      Aplicar nombre
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onClose}
          >
            <Text style={styles.cancelButtonText}>Cerrar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.confirmButton]}
            onPress={handleConfirm}
          >
            <Text style={styles.confirmButtonText}>Confirmar</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
};

export default ModelModal;

//mira al aplicar los nombres no se actualiza el valor del text en los asientos