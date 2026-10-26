import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from "react-native";
import { useAccountDriver } from "../hooks/UseAccountDriverReturn";
import { VehicleDto } from "../types/Vehicle.Dto";
type VehicleData = {
  brand: string;
  model: string;
  plate: string;
  seats: string;
  color: string;
  year: string;
  floors: string;
  type: string;
};

type VehiclesDriverStepProps = {
  onComplete: (vehicleData: VehicleData) => void;
  initialData?: VehicleData;
  driverId?: string;
  onVehicleRegistered?: (vehicleId: string) => void;
};

const VehiclesDriverStep = ({
  onComplete,
  initialData,
  driverId,
  onVehicleRegistered,
}: VehiclesDriverStepProps) => {
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 380;
  const isLargeScreen = width > 768;

  const [selectedVehicleType, setSelectedVehicleType] = useState<string | null>(
    initialData?.type || null
  );
  const [formData, setFormData] = useState<VehicleData>(
    initialData || {
      brand: "",
      model: "",
      plate: "",
      seats: "",
      color: "",
      year: "",
      floors: "1",
      type: "",
    }
  );

  const [formTouched, setFormTouched] = useState(false);
  const { submitVehicle, isLoading, isSuccess, error } = useAccountDriver();
  const [isCompleted, setIsCompleted] = useState(false);
  // Tipos de vehículos disponibles
  const vehicleTypes = [
    {
      id: "car",
      name: "Automóvil",
      icon: "car-sport",
      description: "Vehículo de 4 ruedas, hasta 7 pasajeros (ajustable).",
      defaultFloors: "1",
    },
    {
      id: "van",
      name: "Van",
      icon: "bus",
      description: "Vehículo amplio, 8-15 pasajeros (ajustable).",
      defaultFloors: "1",
    },
    {
      id: "minibus",
      name: "Minibús",
      icon: "car",
      description: "Vehículo para 16-25 pasajeros (ajustable).",
      defaultFloors: "1",
    },
    {
      id: "bus",
      name: "Autobús",
      icon: "bus",
      description: "Vehículo grande, 26+ pasajeros (ajustable).",
      defaultFloors: "2",
    },
  ];

  const handleVehicleTypeSelect = (typeId: string) => {
    setSelectedVehicleType(typeId);

    // Buscar el tipo de vehículo seleccionado
    const selectedType = vehicleTypes.find((type) => type.id === typeId);

    // Actualizar el formulario con el tipo y el número de pisos por defecto
    setFormData((prev) => ({
      ...prev,
      type: typeId,
      floors: selectedType?.defaultFloors || "1",
    }));
  };

  const handleInputChange = (field: keyof VehicleData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormTouched(true);
  };

  const isFormValid =
    formData.brand.trim() &&
    formData.model.trim() &&
    formData.plate.trim() &&
    formData.seats.trim() &&
    formData.color.trim() &&
    formData.year.trim() &&
    formData.floors.trim() &&
    formData.type.trim();
  /*   useEffect(() => {
      const checkCompletion = async () => {
        const value = await AsyncStorage.getItem("step_Vehicles_driver");
        if (value === "completed") {
          setIsCompleted(true);
        }
      };
      checkCompletion();
    }, []); */
  const handleSubmit = async () => {
    if (!isFormValid) {
      setFormTouched(true);
      return;
    }

    try {
      // Convertimos formData a VehicleDto
      const vehicleDto: VehicleDto = {
        driverId: driverId || "",
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        plate: formData.plate.trim(),
        seats: Number(formData.seats),
        color: formData.color.trim(),
        year: Number(formData.year),
        floors: Number(formData.floors),
      };

      const response = await submitVehicle(vehicleDto);
      await AsyncStorage.setItem("step_Vehicles_driver", "completed");
      const vehicleId = response.id;
      setIsCompleted(true);
      onVehicleRegistered?.(vehicleId);
      Alert.alert("¡Éxito!", "Datos del vehículo guardados correctamente.");
      onComplete(formData);
    } catch (err) {
      Alert.alert(
        "Error",
        error || "No se pudo enviar la información del vehículo."
      );
    }
  };

  // Si no se ha seleccionado un tipo de vehículo, mostrar la selección
  if (!selectedVehicleType) {
    return (
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={isSmallScreen ? { padding: 12 } : {}}
        >
          {/* Selector de tipo de vehículo */}
          <View style={styles.vehicleTypeContainer}>
            {vehicleTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.vehicleTypeButton,
                  selectedVehicleType === type.id &&
                  styles.vehicleTypeButtonSelected,
                  isSmallScreen && { padding: 12 },
                ]}
                onPress={() => handleVehicleTypeSelect(type.id)}
              >
                <View
                  style={[
                    styles.vehicleTypeIconContainer,
                    isSmallScreen && {
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                    },
                  ]}
                >
                  <Ionicons
                    name={type.icon as any}
                    size={isSmallScreen ? 20 : 24}
                    color={
                      selectedVehicleType === type.id
                        ? colors.white
                        : colors.primary
                    }
                  />
                </View>
                <Text
                  style={[
                    styles.vehicleTypeName,
                    selectedVehicleType === type.id &&
                    styles.vehicleTypeNameSelected,
                    isSmallScreen && { fontSize: 16 },
                  ]}
                >
                  {type.name}
                </Text>
                <Text
                  style={[
                    styles.vehicleTypeDescription,
                    isSmallScreen && { fontSize: 12 },
                  ]}
                >
                  {type.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  // Si ya se seleccionó un tipo de vehículo, mostrar el formulario completo
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={isSmallScreen ? { padding: 12 } : {}}
        >
          {/* Encabezado con opción para cambiar tipo */}
          <View style={[styles.header, isSmallScreen && { marginBottom: 16 }]}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setSelectedVehicleType(null)}
            >
              <Ionicons
                name="arrow-back"
                size={isSmallScreen ? 20 : 24}
                color={colors.primary}
              />
            </TouchableOpacity>
            <View
              style={[
                styles.iconContainer,
                isSmallScreen && { width: 50, height: 50, borderRadius: 25 },
              ]}
            >
              <Ionicons
                name={
                  (vehicleTypes.find((t) => t.id === selectedVehicleType)
                    ?.icon as any) || "car-sport"
                }
                size={isSmallScreen ? 24 : 28}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.title, isSmallScreen && { fontSize: 19 }]}>
              Información del Vehículo
            </Text>
            <Text style={[styles.subtitle, isSmallScreen && { fontSize: 13 }]}>
              Completa los datos de tu{" "}
              {vehicleTypes
                .find((t) => t.id === selectedVehicleType)
                ?.name.toLowerCase()}
            </Text>
          </View>

          {/* Marca */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.brand && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="business"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Marca del vehículo (ej. Toyota)"
              value={formData.brand}
              onChangeText={(value) => handleInputChange("brand", value)}
              placeholderTextColor={colors.mediumGray}
              autoCapitalize="words"
            />
          </View>

          {/* Modelo */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.model && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="construct"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Modelo (ej. Corolla)"
              value={formData.model}
              onChangeText={(value) => handleInputChange("model", value)}
              placeholderTextColor={colors.mediumGray}
              autoCapitalize="words"
            />
          </View>

          {/* Placa */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.plate && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="document-text"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Placa (ej. ABC-1234)"
              value={formData.plate}
              onChangeText={(value) => handleInputChange("plate", value)}
              placeholderTextColor={colors.mediumGray}
              autoCapitalize="characters"
            />
          </View>

          {/* Año */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.year && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="calendar"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Año (ej. 2021)"
              value={formData.year}
              onChangeText={(value) => handleInputChange("year", value)}
              placeholderTextColor={colors.mediumGray}
              keyboardType="numeric"
              maxLength={4}
            />
          </View>

          {/* Color */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.color && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="color-palette"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Color (ej. Rojo)"
              value={formData.color}
              onChangeText={(value) => handleInputChange("color", value)}
              placeholderTextColor={colors.mediumGray}
              autoCapitalize="words"
            />
          </View>

          {/* Número de asientos */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.seats && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="people"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Número de asientos"
              value={formData.seats}
              onChangeText={(value) => handleInputChange("seats", value)}
              placeholderTextColor={colors.mediumGray}
              keyboardType="numeric"
            />
          </View>

          {/* Número de pisos - Input numérico */}
          <View
            style={[
              styles.inputContainer,
              formTouched && !formData.floors && styles.inputError,
              isSmallScreen && { height: 45, marginBottom: 12 },
            ]}
          >
            <Ionicons
              name="layers"
              size={isSmallScreen ? 18 : 20}
              color={colors.muted}
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Número de pisos (ej. 1, 2)"
              value={formData.floors}
              onChangeText={(value) => handleInputChange("floors", value)}
              placeholderTextColor={colors.mediumGray}
              keyboardType="numeric"
              maxLength={1}
            />
          </View>

          {/* Mensaje informativo sobre pisos */}
          <View
            style={[
              styles.infoContainer,
              isSmallScreen && { padding: 10, marginBottom: 15 },
            ]}
          >
            <Ionicons
              name="information-circle-outline"
              size={isSmallScreen ? 14 : 16}
              color={colors.info}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.infoText, isSmallScreen && { fontSize: 12 }]}>
              La mayoría de{" "}
              {vehicleTypes
                .find((t) => t.id === selectedVehicleType)
                ?.name.toLowerCase()}
              s tienen {formData.floors} piso(s). Si tu vehículo tiene una
              configuración diferente, ingresa el número correcto.
            </Text>
          </View>

          {/* Mensaje de error general */}
          {formTouched && !isFormValid && (
            <Text
              style={[
                styles.errorText,
                isSmallScreen && { fontSize: 12, marginBottom: 12 },
              ]}
            >
              Por favor completa todos los campos correctamente
            </Text>
          )}

          {/* Botón de Continuar */}
          <TouchableOpacity
            onPress={handleSubmit}
            style={[
              styles.submitButton,
              !isFormValid && styles.submitButtonDisabled,
              isSmallScreen && { padding: 14 },
            ]}
            disabled={!isFormValid}
          >
            <Text
              style={[
                styles.submitButtonText,
                isSmallScreen && { fontSize: 15 },
              ]}
            >
              Continuar
            </Text>
            <Ionicons
              name="arrow-forward"
              size={isSmallScreen ? 18 : 20}
              color={colors.white}
            />
          </TouchableOpacity>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 10,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
    paddingTop: 10,
  },
  backButton: {
    position: "absolute",
    left: 0,
    top: 10,
    padding: 8,
    zIndex: 10,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.lightPurple,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  vehicleTypeContainer: {
    marginBottom: 20,
  },
  vehicleTypeButton: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
  },
  vehicleTypeButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  vehicleTypeIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.lightPurple,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  vehicleTypeName: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  vehicleTypeNameSelected: {
    color: colors.white,
  },
  vehicleTypeDescription: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: colors.cardBackground,
    marginBottom: 16,
  },
  inputError: {
    borderColor: colors.error,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    color: colors.text,
    fontSize: 16,
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    padding: 12,
    backgroundColor: colors.lightPurple,
    borderRadius: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: colors.dark,
  },
  submitButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: colors.mediumGray,
  },
  submitButtonText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 16,
    marginRight: 8,
  },
  errorText: {
    color: colors.error,
    textAlign: "center",
    marginBottom: 16,
    fontSize: 14,
  },
});

export default VehiclesDriverStep;
