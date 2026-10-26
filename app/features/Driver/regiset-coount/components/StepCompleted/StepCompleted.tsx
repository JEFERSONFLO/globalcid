
// StepCompleted.tsx
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type StepCompletedProps = {
    onNext?: () => void;
};

const StepCompleted = ({ onNext }: StepCompletedProps) => {
    return (
        <View style={styles.container}>
            <Ionicons name="checkmark-circle-outline" size={80} color={colors.primary} />
            <Text style={styles.title}>¡Paso completado!</Text>
            <Text style={styles.subtitle}>Ya completaste este step de registro.</Text>

            {onNext && (
                <TouchableOpacity style={styles.button} onPress={onNext}>
                    <Text style={styles.buttonText}>Continuar</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        marginVertical: 10,
        color: "#333",
    },
    subtitle: {
        fontSize: 16,
        color: "#666",
        textAlign: "center",
        marginBottom: 20,
    },
    button: {
        backgroundColor: colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 10,
    },
    buttonText: {
        color: "white",
        fontWeight: "600",
        fontSize: 16,
    },
});

export default StepCompleted;
