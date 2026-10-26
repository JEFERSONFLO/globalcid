import { useLayouts } from "@/features/Driver/layouts/hooks/layout.hook";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import CardLyout from "../components/cards/Cards.layouts";
import { SeatData } from "../components/modals/ModelModal";
import { useSeatRegisterV2 } from "../hook/useSeatRegisterV2";
import { SeatDtoV2 } from "../services/Seat.v2.service";
import { styles } from "../styles/Step4.styles.component";

type SeatDriverStepProps = {
  onComplete: () => void;
};

const SeatdriverStep = ({ onComplete }: SeatDriverStepProps) => {
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [seatNames, setSeatNames] = useState<string[]>([]);
  const [seats, setSeats] = useState<SeatData[]>([]);
  const { registerSeats, loading, error } = useSeatRegisterV2();
  const { data: layout } = useLayouts("");

  const selectedLayout = layout?.find(l => l.id === selectedModel);

  console.log('component principal con los asientos', seats)
  const handleSubmit = async () => {
    if (!selectedModel) {
      Alert.alert("Error", "Debes seleccionar un modelo antes de guardar.");
      return;
    }

    const seatMap = new Map(
      selectedLayout?.floors
        ?.flatMap((floor) => floor.seats)
        ?.map((s) => [s.svgSeatId, s.id])
    );
    const seatKeyMap = new Map(
      selectedLayout?.floors
        ?.flatMap((floor) => floor.seats)
        ?.map((s) => [s.svgSeatId, s.svgSeatId])
    );

    const dto: SeatDtoV2 = {
      seatv2: seats.map((seatItem) => {
        const seatId = seatMap?.get(seatItem.seatSvgId);
        const keySvg = seatKeyMap?.get(seatItem.seatSvgId);

        console.log('seatSvgId:', seatItem.seatSvgId);
        console.log('seatId (map):', seatId);
        console.log('key_svg (map):', keySvg);

        return {
          name: seatItem.name,
          seatSvgId: seatId!,
          key_svg: keySvg!,
        };
      }),
    };
    console.log('Datos a enviar al servidor de registro de asientos', dto)
    try {
      console.log("data", dto);
      const register = await registerSeats(dto);
      onComplete();
      Alert.alert("Éxito", "Asientos registrados correctamente");
    } catch (e) {
      Alert.alert("Error", "No se pudieron registrar los asientos");
    }
  };



  return (
    <>
      <KeyboardAvoidingView style={styles.container}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Seleccionar layout de asientos</Text>
            <Text style={styles.sectionSubtitle}>
              Escoge directamente la disposición de asientos de tu vehículo. Cada layout
              incluye la cantidad de asientos correspondiente.
            </Text>
            <CardLyout setSeats={setSeats} setSelectedModel={setSelectedModel} layout={layout} />


          </View>

          <View style={styles.infoContainer}>
            <Ionicons
              name="information-circle"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoText}>
              Esta configuración ayudará a los pasajeros a conocer la capacidad y
              disposición de tu vehículo. Solo se permiten los modelos
              especificados.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.updateNamesButton,
              (!selectedModel || loading) && styles.buttonDisabled
            ]}
            onPress={handleSubmit}
            disabled={!selectedModel || loading}
          >
            <Text style={styles.updateNamesButtonText}>
              {loading ? "Guardando..." : "Guardar configuración"}
            </Text>
          </TouchableOpacity>

          {error && <Text style={styles.errorText}>{error}</Text>}
        </ScrollView>
      </KeyboardAvoidingView>

    </>
  );
};



export default SeatdriverStep;