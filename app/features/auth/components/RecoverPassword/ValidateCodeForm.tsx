// src/features/auth/screen/ValidateCodeForm.tsx
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { router } from "expo-router";
import { useValidateCode } from "../../hooks/useValidateCode";
import { setValidatedRecoveryCode } from "../../state/passwordRecoveryFlow";
import { validateRecoverPasswordDto as validateCodeSchema } from "../../types/recoverPassword";
import Toast from "react-native-toast-message";

export default function ValidateCodeForm() {
    const [code, setCode] = useState("");
    const { handleValidate, loading } = useValidateCode();

    const onSubmit = async (code: string) => {
        const validation = validateCodeSchema.safeParse({ code });
        if (!validation.success) {
            Toast.show({
                type: "error",
                text1: "Código no válido",
                text2: validation.error.issues[0]?.message ?? "Revisa el código",
                position: "top",
            });
            return;
        }
        const success = await handleValidate(validation.data.code);
        if (success) {
            setValidatedRecoveryCode(validation.data.code);
            router.push("/reset-password");
        }
    };

    return (
        <>

            <View style={styles.inputContainer}>
                <Ionicons name="keypad-outline" size={20} color="#999" style={styles.icon} />


                <TextInput
                    style={styles.input}
                    placeholder="Código de verificación"
                    value={code}
                    onChangeText={setCode}
                    keyboardType="default"
                    placeholderTextColor="#aaa"
                /></View>




            <TouchableOpacity
                style={[styles.blackButton, loading && { opacity: 0.7 }]}
                onPress={() => onSubmit(code)}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.blackButtonText}>Validar código</Text>
                )}
            </TouchableOpacity>
        </>
    );
}

const styles = StyleSheet.create({

    whiteButton: {
        borderWidth: 1,
        borderColor: '#000',
        paddingVertical: 14,
        borderRadius: 10,
    },
    whiteButtonText: {
        color: '#000',
        textAlign: 'center',
        fontWeight: 'bold',
    }, inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 16,
        backgroundColor: '#fff',
    },
    icon: {
        marginRight: 8,
    },
    blackButton: {
        backgroundColor: '#000',
        paddingVertical: 14,
        borderRadius: 10,
        marginBottom: 12,
    },
    blackButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold',
    }, input: {
        flex: 1,
        height: Platform.OS === 'ios' ? 40 : 48,
        color: '#000',
    }
});
