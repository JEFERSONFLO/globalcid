/* import React from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { VehicleType } from "../../../types/Vehicletype.type";
import { FormData } from "../../../types/data";
import ColorPickerModal from "../Color/ModalColorPicker";

type VehicleDetailsStepProps = {
    formData: FormData;
    handleInputChange: (field: keyof FormData, value: string) => void;
    setShowDatePicker: (show: boolean) => void;
    setShowColorPicker: (show: boolean) => void;
    showDatePicker: boolean;
    showColorPicker: boolean;
};


const vehiclesWithFloors = [VehicleType.BUS, VehicleType.CAMION];

export default function VehicleDetailsStep({
    formData,
    handleInputChange,
    setShowDatePicker,
    setShowColorPicker,
    showDatePicker,
    showColorPicker,
}: VehicleDetailsStepProps) {
    const showFloorsInput = vehiclesWithFloors.includes(formData.type);

    return (
        <>
            <View style={styles.formGroup}>
                <Text style={styles.label}>Placa</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: ABC-123"
                    value={formData.plate}
                    onChangeText={(text) => handleInputChange("plate", text)}
                    placeholderTextColor="#999"
                    autoCapitalize="characters"
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Vencimiento SOAT</Text>
                <TouchableOpacity
                    onPress={() => setShowDatePicker(true)}
                    style={[styles.input, { justifyContent: "center" }]}
                >
                    <Text style={{ color: formData.soatValidUntil ? "#000" : "#999" }}>
                        {formData.soatValidUntil || "Seleccionar fecha"}
                    </Text>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={
                            formData.soatValidUntil
                                ? new Date(formData.soatValidUntil)
                                : new Date()
                        }
                        mode="date"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        minimumDate={new Date()}
                        onChange={(_, selectedDate) => {
                            setShowDatePicker(Platform.OS === "ios");
                            if (selectedDate) {
                                const formattedDate = selectedDate.toISOString().split("T")[0];
                                handleInputChange("soatValidUntil", formattedDate);
                            }
                        }}
                    />
                )}
            </View>

            {showFloorsInput && (
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Número de Pisos</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ej: 2"
                        value={formData.floors}
                        onChangeText={(text) => handleInputChange("floors", text)}
                        keyboardType="numeric"
                        placeholderTextColor="#999"
                    />
                </View>
            )}

            <View style={styles.formGroup}>
                <Text style={styles.label}>Número de asientos</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: 4"
                    value={formData.seats}
                    onChangeText={(text) => handleInputChange("seats", text)}
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Color del vehículo</Text>
                <TouchableOpacity
                    style={[
                        styles.colorPreview,
                        { backgroundColor: formData.color || "#ccc" },
                    ]}
                    onPress={() => setShowColorPicker(true)}
                >
                    <Text style={styles.colorPreviewText}>
                        {formData.color || "Seleccionar color"}
                    </Text>
                </TouchableOpacity>

                <TextInput
                    style={styles.input}
                    placeholder="Color personalizado o #HEX"
                    value={formData.color}
                    onChangeText={(text) => handleInputChange("color", text)}
                    placeholderTextColor="#999"
                />

                <ColorPickerModal
                    visible={showColorPicker}
                    value={formData.color}
                    onSelectColor={(hex) => handleInputChange("color", hex)}
                    onClose={() => setShowColorPicker(false)}
                />
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    formGroup: {
        marginBottom: 22,
    }, label: {
        fontSize: 15,
        color: "#444",
        marginBottom: 10,
        fontWeight: "600",
    },
    input: {
        backgroundColor: "#f9f9f9",
        borderRadius: 0,
        padding: 16,
        fontSize: 16,
        color: "#000",
        borderBottomWidth: 1,
        borderBottomColor: "#e8e8e8",
        fontWeight: "500",
    }, pickerContainer: {
        backgroundColor: "#f9f9f9",
        borderRadius: 0,
        borderBottomWidth: 1,
        borderBottomColor: "#e8e8e8",
    },
    picker: {
        height: 50,
        width: "100%",
        color: "#000",
    },
    colorPreview: {
        padding: 10,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "#ccc",
        alignItems: "center",
        marginTop: 10,
    },
    colorPreviewText: {
        color: "#000",
        fontWeight: "500",
    },
}); */