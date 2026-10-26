import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ModelModal from "../components/modals/ModelModal";
import NamingModal from "../components/modals/NamingModal";
import PreviewModal from "../components/modals/PreviewModal";
import { useSeatRegister } from "../hook/useSeatRegister";

type SeatDriverStepProps = {
  onComplete: () => void;
  driverId?: string;
  vehicleId?: string;
};
const SeatdriverStep = ({
  onComplete,
  driverId,
  vehicleId,
}: SeatDriverStepProps) => {
  const [passengerSeats, setPassengerSeats] = useState("");
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [isModelModalVisible, setIsModelModalVisible] = useState(false);
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);
  const [seatNames, setSeatNames] = useState<string[]>([]);
  const [isNamingModalVisible, setIsNamingModalVisible] = useState(false);
  const { registerSeats, loading, error } = useSeatRegister();
  const [isCompleted, setIsCompleted] = useState(false);
  // Modelos disponibles por cantidad de asientos - SOLO ESTOS PERMITIDOS
  const modelsBySeats: Record<number, string[]> = {
    4: ["Auto 4 Asientos"],
    6: ["Auto 6 Asientos"],
    7: ["Auto 7 Asientos"],
    10: ["Van 10 Asientos"],
    14: ["Minibús 14 Asientos"],
  };

  // Cantidades de asientos permitidas
  const allowedSeatCounts = [4, 6, 7, 10, 14];

  const handleSeatInput = (text: string) => {
    // Permitir solo números
    const numericText = text.replace(/[^0-9]/g, "");
    setPassengerSeats(numericText);
    setSelectedModel(null); // Resetear modelo cuando cambia la cantidad
    setSeatNames([]); // resetear nombres si cambia número
  };

  const openModelModal = () => {
    if (!passengerSeats || parseInt(passengerSeats) === 0) {
      Alert.alert(
        "Error",
        "Por favor ingresa la cantidad de asientos para pasajeros"
      );
      return;
    }

    const seats = parseInt(passengerSeats);
    if (!allowedSeatCounts.includes(seats)) {
      Alert.alert(
        "Cantidad no permitida",
        `Solo se permiten las siguientes cantidades de asientos: ${allowedSeatCounts.join(
          ", "
        )}`
      );
      return;
    }

    setIsModelModalVisible(true);
  };

  const selectModel = (model: string) => {
    setSelectedModel(model);
    setIsModelModalVisible(false);

    // Inicializar nombres vacíos según número de asientos
    const count = parseInt(passengerSeats);
    setSeatNames(Array(count).fill(""));

    // Abrir modal para nombrar asientos
    setIsNamingModalVisible(true);
  };

  const getAvailableModels = () => {
    const seats = parseInt(passengerSeats);
    return modelsBySeats[seats] || [];
  };

  const isValidSeatCount = () => {
    const seats = parseInt(passengerSeats);
    return allowedSeatCounts.includes(seats);
  };

  const handleSeatNameChange = (index: number, value: string) => {
    const updated = [...seatNames];
    updated[index] = value;
    setSeatNames(updated);
  };

  /* useEffect(() => {
    const checkCompletion = async () => {
      const value = await AsyncStorage.getItem("step_Seat_driver");
      if (value === "completed") {
        setIsCompleted(true);
      }
    };
    checkCompletion();
  }, []); */
  const handleSubmit = async () => {
    const dto = {
      driverId: driverId || "",
      vehicleId: vehicleId || "",
      seats: seatNames.map((name, index) => ({
        name,
        seatIndex: index + 1, // número, no string
        position: `pos-${index + 1}`,
      })),
    };

    try {
      await registerSeats(dto);
      await AsyncStorage.setItem("step_Seat_driver", "completed");
      setIsCompleted(true);
      onComplete();
      Alert.alert("Éxito", "Asientos registrados correctamente");
    } catch (e) {
      Alert.alert("Error", "No se pudieron registrar los asientos");
    }
  };
  console.log("Error al subir los sitios", error);
  return (
    <>
      {/* Sección de ingreso de cantidad de asientos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Asientos para pasajeros</Text>
        <Text style={styles.sectionSubtitle}>
          Ingresa la cantidad de asientos disponibles para pasajeros (sin contar
          el conductor). Solo se permiten: 6, 7, 10 o 14 asientos.
        </Text>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Asientos para pasajeros</Text>
          <TextInput
            style={[
              styles.input,
              !isValidSeatCount() && passengerSeats !== "" && styles.inputError,
            ]}
            placeholder="Ej: 6, 7, 10 o 14"
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            value={passengerSeats}
            onChangeText={handleSeatInput}
            maxLength={2}
          />
        </View>

        {!isValidSeatCount() && passengerSeats !== "" && (
          <Text style={styles.errorText}>
            Solo se permiten: 6, 7, 10 o 14 asientos
          </Text>
        )}
      </View>

      {/* Sección de actualización de nombres */}
      {selectedModel && seatNames.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nombres de los asientos</Text>
          <Text style={styles.sectionSubtitle}>
            Puedes actualizar los nombres de los asientos en cualquier momento
          </Text>

          <TouchableOpacity
            style={styles.updateNamesButton}
            onPress={() => setIsNamingModalVisible(true)}
          >
            <Ionicons name="create-outline" size={18} color={colors.white} />
            <Text style={styles.updateNamesButtonText}>Actualizar nombres</Text>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity
        style={styles.updateNamesButton}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.updateNamesButtonText}>
          {loading ? "Guardando..." : "Guardar configuración"}
        </Text>
      </TouchableOpacity>
      {/* Sección de selección de modelo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configuración de asientos</Text>
        <Text style={styles.sectionSubtitle}>
          Selecciona el modelo que coincide con la disposición de tus asientos
        </Text>

        {isValidSeatCount() && (
          <TouchableOpacity
            style={styles.modelSelector}
            onPress={openModelModal}
            disabled={!isValidSeatCount()}
          >
            {selectedModel ? (
              <View style={styles.modelSelectedContainer}>
                <Text style={styles.modelSelectedText}>{selectedModel}</Text>
                <TouchableOpacity
                  onPress={() => setIsPreviewModalVisible(true)}
                  style={styles.previewButton}
                >
                  <Text style={styles.previewButtonText}>Ver modelo</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.modelPlaceholder}>
                Seleccionar modelo ({passengerSeats} asientos)
              </Text>
            )}
            <Ionicons name="chevron-down" size={20} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Información adicional */}
      <View style={styles.infoContainer}>
        <Ionicons name="information-circle" size={20} color={colors.primary} />
        <Text style={styles.infoText}>
          Esta configuración ayudará a los pasajeros a conocer la capacidad y
          disposición de tu vehículo. Solo se permiten los modelos
          especificados.
        </Text>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
      <ModelModal
        visible={isModelModalVisible}
        onClose={() => setIsModelModalVisible(false)}
        passengerSeats={passengerSeats}
        models={getAvailableModels()}
        selectedModel={selectedModel}
        onSelect={selectModel}
      />

      <NamingModal
        visible={isNamingModalVisible}
        onClose={() => setIsNamingModalVisible(false)}
        seatNames={seatNames}
        onChangeName={handleSeatNameChange}
        onSave={() => {
          setIsNamingModalVisible(false);
          setIsPreviewModalVisible(true);
        }}
      />

      <PreviewModal
        visible={isPreviewModalVisible}
        onClose={() => setIsPreviewModalVisible(false)}
        selectedModel={selectedModel}
        seatNames={seatNames}
      />
    </>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.background,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: 16,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: "column",
    gap: 12,
  },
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
  inputError: {
    borderColor: colors.error,
    backgroundColor: colors.lightPurple,
  },
  inputLabel: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "left",
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 8,
  },
  modelSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modelSelectedContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modelPlaceholder: {
    fontSize: 14,
    color: colors.muted,
    flex: 1,
  },
  modelSelectedText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  previewButton: {
    padding: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    marginLeft: 12,
  },
  previewButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "600",
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    backgroundColor: colors.lightPurple,
    borderRadius: 12,
    marginTop: "auto",
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  updateNamesButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  updateNamesButtonText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 8,
  },
});

export default SeatdriverStep;
