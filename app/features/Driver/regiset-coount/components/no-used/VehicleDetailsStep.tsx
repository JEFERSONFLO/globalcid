/* import { Picker } from "@react-native-picker/picker";
import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { VehicleType } from "../../../types/Vehicletype.type";
import { FormData } from "../../../types/data";

type VehicleDetailsStepProps = {
    formData: FormData;
    handleInputChange: (field: keyof FormData, value: string) => void;
    setShowDatePicker: (show: boolean) => void;
    setShowColorPicker: (show: boolean) => void;
    showDatePicker: boolean;
    showColorPicker: boolean;
};


export default function VehicleInfoStep({
    formData,
    handleInputChange,
    setShowDatePicker,
    setShowColorPicker,
    showDatePicker,
    showColorPicker,
}: VehicleDetailsStepProps) {
    return (
        <>
            <View style={styles.formGroup}>
                <Text style={styles.label}>Tipo de vehículo</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={formData.type}
                        onValueChange={(itemValue) => handleInputChange("type", itemValue)}
                        style={styles.picker}
                        dropdownIconColor="#666"
                    >
                        {Object.values(VehicleType).map((type) => (
                            <Picker.Item key={type} label={type} value={type} />
                        ))}
                    </Picker>
                </View>
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Marca</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Toyota"
                    value={formData.brand}
                    onChangeText={(text) => handleInputChange("brand", text)}
                    placeholderTextColor="#999"
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Modelo</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Yaris 2021"
                    value={formData.model}
                    onChangeText={(text) => handleInputChange("model", text)}
                    placeholderTextColor="#999"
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
    }, input: {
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
}); */