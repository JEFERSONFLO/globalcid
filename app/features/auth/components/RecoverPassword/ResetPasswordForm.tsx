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
} from "react-native";

import { useResetPassword } from "../../hooks/useResetPassword";
import { colors } from "@/theme/colors";
import {
    clearValidatedRecoveryCode,
    getValidatedRecoveryCode,
} from "../../state/passwordRecoveryFlow";

function ValidationIcon({ valid }: { valid: boolean }) {
    return (
        <Ionicons
            name={valid ? "checkmark-circle" : "close-circle"}
            size={18}
            color={valid ? "green" : "red"}
            style={{ marginRight: 6 }}
        />
    );
}

export default function ResetPasswordForm() {
    const [password, setPassword] = useState("");
    const { handleReset, loading, error } = useResetPassword();
    const [showPassword, setShowPassword] = useState(false);
    const [code] = useState(() => getValidatedRecoveryCode());

    const validations = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[\W_]/.test(password),
    };

    const isPasswordValid =
        validations.length &&
        validations.uppercase &&
        validations.lowercase &&
        validations.number &&
        validations.special;

    const onSubmit = async () => {
        if (!code) {
            return;
        }
        if (!isPasswordValid) {
            alert("La contraseña no cumple con los requisitos.");
            return;
        }
        const success = await handleReset(code, password);
        if (success) {
            clearValidatedRecoveryCode();
        }
    };

    if (!code || typeof code !== "string") {
        return (
            <Text style={{ textAlign: "center", color: "red" }}>
                Código de verificación no válido.
            </Text>
        );
    }
    const togglePasswordVisibility = () => setShowPassword(!showPassword);

    return (
        <>
            <View style={styles.inputContainer}>
                <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#999"
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Nueva contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    placeholderTextColor="#aaa"
                />
                <TouchableOpacity onPress={togglePasswordVisibility}>
                    <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#999"
                    />
                </TouchableOpacity>
            </View>

            <Text style={styles.passwordInfo}>La contraseña debe cumplir con:</Text>

            <View style={styles.validationItem}>
                <ValidationIcon valid={validations.length} />
                <Text style={{ color: validations.length ? "green" : "red" }}>
                    Al menos 8 caracteres
                </Text>
            </View>
            <View style={styles.validationItem}>
                <ValidationIcon valid={validations.uppercase} />
                <Text style={{ color: validations.uppercase ? "green" : "red" }}>
                    Una letra mayúscula
                </Text>
            </View>
            <View style={styles.validationItem}>
                <ValidationIcon valid={validations.lowercase} />
                <Text style={{ color: validations.lowercase ? "green" : "red" }}>
                    Una letra minúscula
                </Text>
            </View>
            <View style={styles.validationItem}>
                <ValidationIcon valid={validations.number} />
                <Text style={{ color: validations.number ? "green" : "red" }}>
                    Un número
                </Text>
            </View>
            <View style={styles.validationItem}>
                <ValidationIcon valid={validations.special} />
                <Text style={{ color: validations.special ? "green" : "red" }}>
                    Un carácter especial
                </Text>
            </View>

            <Text style={styles.passwordExample}>Ejemplo: Contraseña1@</Text>

            <TouchableOpacity
                style={[
                    styles.blackButton,
                    (loading || !isPasswordValid) && { opacity: 0.7 },
                ]}
                onPress={onSubmit}
                disabled={loading || !isPasswordValid}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.blackButtonText}>Cambiar contraseña</Text>
                )}
            </TouchableOpacity>

            {error && <Text style={styles.errorText}>{error}</Text>}
        </>
    );
}

const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderColor: colors.light,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 8,
        backgroundColor: colors.white,
    },
    icon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        height: Platform.OS === "ios" ? 40 : 48,
        color: colors.black,
    },
    passwordInfo: {
        marginBottom: 8,
        color: colors.dark,
        fontSize: 14,
        fontWeight: "bold",
    },
    validationItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 4,
    },
    passwordExample: {
        marginTop: 12,
        marginBottom: 16,
        color: colors.dark,
        fontSize: 14,
        fontWeight: "bold",
        fontStyle: "normal",
    },
    blackButton: {
        backgroundColor: colors.primary,
        paddingVertical: 14,
        borderRadius: 10,
        marginBottom: 12,
    },
    blackButtonText: {
        color: colors.white,
        textAlign: "center",
        fontWeight: "bold",
    },
    errorText: {
        color: colors.error,
        textAlign: "center",
        marginTop: 8,
    },
});
