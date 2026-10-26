import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions
} from "react-native";
import { ViewListComponent } from "../components/ViewList.component";
import { useAccountDriver } from "../hooks/UseAccountDriverReturn";
import { styles } from "../styles/Step3.styles.component";
import { VehicleDto } from "../types/Vehicle.Dto";
import { vehicleTypes } from "../types/Vehicles.type";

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
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 380;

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
  const { submitVehicle, isLoading } = useAccountDriver();

  // Obtener el tipo de vehículo seleccionado
  const currentVehicleType = useMemo(() => {
    return vehicleTypes.find((type) => type.id === selectedVehicleType);
  }, [selectedVehicleType]);

  // Generar opciones de asientos según el tipo de vehículo
  const seatOptions = useMemo(() => {
    const options = [{ label: "Selecciona número de asientos", value: "" }];

    if (!currentVehicleType) return options;

    // Configurar rangos de asientos según el tipo de vehículo
    switch (currentVehicleType.id) {
      case "car":
        // Automóvil: 2-7 asientos
        for (let i = 4; i <= 7; i++) {
          options.push({ label: `${i} asientos`, value: i.toString() });
        }
        break;
      case "van":
        // Van: 8-15 asientos
        for (let i = 8; i <= 15; i++) {
          options.push({ label: `${i} asientos`, value: i.toString() });
        }
        break;
      case "minibus":
        // Minibús: 16-25 asientos
        for (let i = 16; i <= 25; i++) {
          options.push({ label: `${i} asientos`, value: i.toString() });
        }
        break;
      case "bus":
        // Autobús: 26-60 asientos
        for (let i = 26; i <= 60; i += 2) {
          options.push({ label: `${i} asientos`, value: i.toString() });
        }
        break;
    }
    return options;
  }, [currentVehicleType]);

  // Determinar si el vehículo solo puede tener 1 piso
  const isSingleFloorOnly = useMemo(() => {
    if (!currentVehicleType) return true;
    // Solo los autobuses pueden tener más de 1 piso
    return currentVehicleType.id !== "bus";
  }, [currentVehicleType]);

  // Efecto para ajustar el número de pisos cuando se selecciona un tipo de vehículo
  useEffect(() => {
    if (currentVehicleType && isSingleFloorOnly) {
      // Si solo puede tener 1 piso, forzar a "1"
      setFormData(prev => ({ ...prev, floors: "1" }));
    }
  }, [currentVehicleType, isSingleFloorOnly]);

  const yearOptions = useMemo<{ label: string; value: string }[]>(() => {
    const currentYear = new Date().getFullYear();
    const startYear = 1980;

    return [
      { label: "Selecciona el año", value: "" },
      ...Array.from(
        { length: currentYear - startYear + 1 },
        (_, i) => {
          const year = currentYear - i;
          return {
            label: year.toString(),
            value: year.toString(),
          };
        }
      ),
    ];
  }, []);

  // Función para formatear la placa automáticamente
  const formatPlate = (input: string): string => {
    let cleanInput = input.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    if (input.includes('-')) {
      const parts = input.split('-');
      if (parts.length === 2) {
        const beforeDash = parts[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        const afterDash = parts[1].replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

        let formattedBefore = beforeDash;
        if (formattedBefore.length > 3) {
          formattedBefore = formattedBefore.substring(0, 3);
        }

        let formattedAfter = afterDash;
        if (formattedAfter.length > 4) {
          formattedAfter = formattedAfter.substring(0, 4);
        }

        return `${formattedBefore}-${formattedAfter}`;
      }
    }

    if (cleanInput.length >= 5) {
      if (cleanInput.length >= 6) {
        const beforeDash = cleanInput.substring(0, 3);
        const afterDash = cleanInput.substring(3);
        return `${beforeDash}-${afterDash}`;
      } else {
        const beforeDash = cleanInput.substring(0, 2);
        const afterDash = cleanInput.substring(2);
        return `${beforeDash}-${afterDash}`;
      }
    }

    return cleanInput;
  };

  const handleVehicleTypeSelect = (typeId: string) => {
    setSelectedVehicleType(typeId);
    const selectedType = vehicleTypes.find((type) => type.id === typeId);
    setFormData((prev) => ({
      ...prev,
      type: typeId,
      floors: selectedType?.defaultFloors || "1",
      seats: "", // Resetear asientos al cambiar tipo
    }));
  };

  const handleInputChange = (field: keyof VehicleData, value: string) => {
    if (field === 'plate') {
      const formattedValue = formatPlate(value);
      setFormData((prev) => ({ ...prev, [field]: formattedValue }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
    setFormTouched(true);
  };

  // Función para validar el formato de la placa (Perú)
  const isValidPlateFormat = (plate: string): boolean => {
    const dashCount = (plate.match(/-/g) || []).length;
    if (dashCount !== 1) return false;

    const parts = plate.split('-');
    if (parts.length !== 2) return false;

    const beforeDash = parts[0];
    const afterDash = parts[1];

    if (beforeDash.length < 2 || beforeDash.length > 3) return false;
    if (!/^[A-Z0-9]+$/.test(beforeDash)) return false;

    if (afterDash.length < 3 || afterDash.length > 4) return false;
    if (!/^[A-Z0-9]+$/.test(afterDash)) return false;

    return true;
  };

  const isFormValid =
    formData.brand.trim() &&
    formData.model.trim() &&
    formData.plate.trim() &&
    isValidPlateFormat(formData.plate) &&
    formData.seats.trim() &&
    formData.color.trim() &&
    formData.year.trim() &&
    formData.floors.trim() &&
    formData.type.trim();

  const handleSubmit = async () => {
    if (!isFormValid) {
      setFormTouched(true);
      return;
    }

    try {
      const vehicleDto: VehicleDto = {
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        plate: formData.plate.trim(),
        seats: Number(formData.seats),
        color: formData.color.trim(),
        year: Number(formData.year),
        floors: Number(formData.floors),
      };

      const response = await submitVehicle(vehicleDto);
      const vehicleId = response.id;
      onVehicleRegistered?.(vehicleId);
      Alert.alert("¡Éxito!", "Datos del vehículo guardados correctamente.");
      onComplete(formData);
    } catch (err) {
      Alert.alert(
        "Error",
        "No se pudo enviar la información del vehículo."
      );
    }
  };

  if (!selectedVehicleType) {
    return (
      <ViewListComponent
        isSmallScreen={isSmallScreen}
        vehicleTypes={vehicleTypes}
        selectedVehicleType={selectedVehicleType}
        handleVehicleTypeSelect={handleVehicleTypeSelect}
      />
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={isSmallScreen ? { padding: 12 } : {}}
        >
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

          {/* Placa con formato automático */}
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
              placeholder="Placa (ej. ABC-123 o AB-1234)"
              value={formData.plate}
              onChangeText={(value) => handleInputChange("plate", value)}
              placeholderTextColor={colors.mediumGray}
              autoCapitalize="characters"
              maxLength={8}
            />
          </View>

          {/* Indicador de formato de placa */}
          {formData.plate && !isValidPlateFormat(formData.plate) && (
            <Text style={[styles.errorText, isSmallScreen && { fontSize: 12, marginBottom: 8 }]}>
              Formato válido: 2-3 letras/números + guion + 3-4 letras/números (ej: ABC-123, AB-1234, A1B-2C3)
            </Text>
          )}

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
            <Picker
              selectedValue={formData.year}
              onValueChange={(value) => handleInputChange("year", value)}
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              dropdownIconColor={colors.primary}
            >
              {yearOptions.map((option) => (
                <Picker.Item
                  key={option.value}
                  label={option.label}
                  value={option.value}
                />
              ))}
            </Picker>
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

          {/* Número de asientos - Selector con opciones recomendadas */}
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
            <Picker
              selectedValue={formData.seats}
              onValueChange={(value) => handleInputChange("seats", value)}
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              dropdownIconColor={colors.primary}
            >
              {seatOptions.map((option) => (
                <Picker.Item
                  key={option.value}
                  label={option.label}
                  value={option.value}
                />
              ))}
            </Picker>
          </View>

          {/* Número de pisos - Selector o texto fijo */}
          {isSingleFloorOnly ? (
            // Solo mostrar texto cuando solo puede tener 1 piso
            <View
              style={[
                styles.inputContainer,
                isSmallScreen && { height: 45, marginBottom: 12 },
                { backgroundColor: colors.lightGray }
              ]}
            >
              <Ionicons
                name="layers"
                size={isSmallScreen ? 18 : 20}
                color={colors.muted}
                style={styles.icon}
              />
              <Text style={[styles.input, isSmallScreen && { fontSize: 15 }, { color: colors.text }]}>
                1 piso (configuración estándar para {currentVehicleType?.name.toLowerCase()}s)
              </Text>
            </View>
          ) : (
            // Selector para vehículos que pueden tener más de 1 piso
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
              <Picker
                selectedValue={formData.floors}
                onValueChange={(value) => handleInputChange("floors", value)}
                style={[styles.input, isSmallScreen && { fontSize: 15 }]}
                dropdownIconColor={colors.primary}
              >
                <Picker.Item label="Selecciona número de pisos" value="" />
                <Picker.Item label="1 piso" value="1" />
                <Picker.Item label="2 pisos" value="2" />
              </Picker>
            </View>
          )}

          {/* Mensaje informativo */}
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
              {isSingleFloorOnly
                ? `Los ${currentVehicleType?.name.toLowerCase()}s generalmente tienen 1 piso.`
                : `Los ${currentVehicleType?.name.toLowerCase()}s pueden tener 1 o 2 pisos.`
              }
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
              (!isFormValid || isLoading) && styles.submitButtonDisabled,
              isSmallScreen && { padding: 14 },
            ]}
            disabled={!isFormValid || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <>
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
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default VehiclesDriverStep;