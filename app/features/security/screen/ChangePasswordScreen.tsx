import { validateRecoverPassword } from "@/features/auth/service/authService";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChangePassword, resetPassword } from "../service/sercurity.service";

export default function ChangePasswordScreen() {
    const [currentStep, setCurrentStep] = useState(1); // 1: Contraseña actual, 2: Código, 3: Nueva contraseña
    const [currentPassword, setCurrentPassword] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleNextStep = async () => {
        if (currentStep === 1) {
            if (!currentPassword) {
                Alert.alert("Error", "Por favor ingresa tu contraseña actual");
                return;
            }

            setIsLoading(true);
            try {
                await ChangePassword({ currentPassword });
                setIsLoading(false);
                handleSendCode(); // envía el código si todo ok
                setCurrentStep(2);
            } catch {
                setIsLoading(false);
            }
            return;
        }

        if (currentStep === 2) {
            if (!verificationCode) {
                Alert.alert("Error", "Por favor ingresa el código de verificación");
                return;
            }

            setIsLoading(true);
            try {
                const data = { code: verificationCode };
                await validateRecoverPassword(data);
                setIsLoading(false);
                setCurrentStep(3);
            } catch (error: any) {
                setIsLoading(false);
                Alert.alert("Error", error.message || "Código inválido");
            }
            return;
        }

        if (currentStep === 3) {
            if (!newPassword || !confirmPassword) {
                Alert.alert("Error", "Por favor completa ambos campos");
                return;
            }
            if (newPassword !== confirmPassword) {
                Alert.alert("Error", "Las contraseñas no coinciden");
                return;
            }

            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/;
            if (!passwordRegex.test(newPassword)) {
                Alert.alert(
                    "Contraseña inválida",
                    "La contraseña debe tener al menos 8 caracteres, incluir al menos una letra mayúscula, una minúscula, un número y un carácter especial.\n\nEjemplo válido: Password123!"
                );
                return;
            }

            setIsLoading(true);
            try {
                const data = { code: verificationCode, password: newPassword };
                await resetPassword(data);
                setIsLoading(false);
                Alert.alert("Éxito", "Tu contraseña ha sido cambiada correctamente", [
                    { text: "OK", onPress: () => setCurrentStep(1) },
                ]);
                setCurrentPassword("");
                setVerificationCode("");
                setNewPassword("");
                setConfirmPassword("");
            } catch (error: any) {
                setIsLoading(false);
                Alert.alert("Error", error.message || "No se pudo cambiar la contraseña");
            }
            return;
        }
    };

    const handlePasswordChange = () => {
        setIsLoading(true);
        // Simulación de cambio de contraseña
        setTimeout(() => {
            setIsLoading(false);
            Alert.alert("Éxito", "Tu contraseña ha sido cambiada correctamente", [
                { text: "OK", onPress: () => setCurrentStep(1) },
            ]);
            setCurrentPassword("");
            setVerificationCode("");
            setNewPassword("");
            setConfirmPassword("");
        }, 1500);
    };

    const handleSendCode = () => {
        Alert.alert(
            "Código enviado",
            "Hemos enviado un código de verificación a tu correo electrónico registrado"
        );
    };

    const toggleShowNewPassword = () => {
        setShowNewPassword(!showNewPassword);
    };

    const toggleShowConfirmPassword = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.container}
            >
                <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Cambiar Contraseña</Text>
                        <Text style={styles.headerSubtitle}>
                            Sigue los pasos para actualizar tu contraseña
                        </Text>
                    </View>

                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                            <View
                                style={[styles.progressFill, { width: `${currentStep * 33.33}%` }]}
                            />
                        </View>
                        <Text style={styles.progressText}>Paso {currentStep} de 3</Text>
                    </View>

                    {currentStep === 1 && (
                        <View style={styles.formContainer}>
                            <Text style={styles.label}>Contraseña Actual</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    secureTextEntry
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    placeholder="Ingresa tu contraseña actual"
                                    placeholderTextColor={colors.muted}
                                />
                                <Ionicons
                                    name="lock-closed"
                                    size={20}
                                    color={colors.gray}
                                    style={styles.inputIcon}
                                />
                            </View>
                            <TouchableOpacity
                                style={styles.sendCodeButton}
                                onPress={handleSendCode}
                            >
                                <Text style={styles.sendCodeText}>Enviar Código de Verificación</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {currentStep === 2 && (
                        <View style={styles.formContainer}>
                            <Text style={styles.label}>Código de Verificación</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    value={verificationCode}
                                    onChangeText={setVerificationCode}
                                    placeholder="Ingresa el código de 6 dígitos"
                                    placeholderTextColor={colors.muted}
                                />
                                <Ionicons
                                    name="key"
                                    size={20}
                                    color={colors.gray}
                                    style={styles.inputIcon}
                                />
                            </View>
                            <TouchableOpacity style={styles.resendCodeButton}>
                                <Text style={styles.resendCodeText}>Reenviar código</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {currentStep === 3 && (
                        <View style={styles.formContainer}>
                            <Text style={styles.label}>Nueva Contraseña</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    secureTextEntry={!showNewPassword}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholder="Crea una nueva contraseña"
                                    placeholderTextColor={colors.muted}
                                />
                                <TouchableOpacity onPress={toggleShowNewPassword}>
                                    <Ionicons
                                        name={showNewPassword ? "eye-off" : "eye"}
                                        size={20}
                                        color={colors.gray}
                                        style={styles.inputIcon}
                                    />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.label}>Confirmar Contraseña</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    secureTextEntry={!showConfirmPassword}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    placeholder="Repite tu nueva contraseña"
                                    placeholderTextColor={colors.muted}
                                />
                                <TouchableOpacity onPress={toggleShowConfirmPassword}>
                                    <Ionicons
                                        name={showConfirmPassword ? "eye-off" : "eye"}
                                        size={20}
                                        color={colors.gray}
                                        style={styles.inputIcon}
                                    />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.passwordRequirements}>
                                <Text style={styles.requirementTitle}>Requisitos de contraseña:</Text>
                                <Text style={styles.requirementText}>
                                    • Mínimo 8 caracteres
                                </Text>
                                <Text style={styles.requirementText}>
                                    • Al menos una letra mayúscula (A-Z)
                                </Text>
                                <Text style={styles.requirementText}>
                                    • Al menos una letra minúscula (a-z)
                                </Text>
                                <Text style={styles.requirementText}>• Al menos un número (0-9)</Text>
                                <Text style={styles.requirementText}>
                                    • Al menos un carácter especial (!@#$%^&*, etc.)
                                </Text>
                                <Text style={[styles.requirementText, styles.exampleText]}>
                                    Ejemplo válido: Password123!
                                </Text>
                            </View>
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.nextButton}
                        onPress={handleNextStep}
                        disabled={isLoading}
                    >
                        <Text style={styles.nextButtonText}>
                            {isLoading
                                ? "Procesando..."
                                : currentStep === 3
                                    ? "Cambiar Contraseña"
                                    : "Siguiente"}
                        </Text>
                        {!isLoading && currentStep !== 3 && (
                            <Ionicons name="arrow-forward" size={20} color={colors.white} />
                        )}
                    </TouchableOpacity>

                    {currentStep > 1 && (
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => setCurrentStep(currentStep - 1)}
                            disabled={isLoading}
                        >
                            <Text style={styles.backButtonText}>Regresar</Text>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flex: 1,
    },
    scrollContainer: {
        paddingBottom: 40,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 16,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: colors.text,
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
        color: colors.muted,
    },
    progressContainer: {
        paddingHorizontal: 24,
        marginBottom: 32,
    },
    progressBar: {
        height: 6,
        backgroundColor: colors.progressBackground,
        borderRadius: 3,
        overflow: "hidden",
        marginBottom: 8,
    },
    progressFill: {
        height: "100%",
        backgroundColor: colors.primary,
    },
    progressText: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
    },
    formContainer: {
        paddingHorizontal: 24,
        marginBottom: 32,
    },
    label: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.cardBackground,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    input: {
        flex: 1,
        height: 56,
        fontSize: 16,
        color: colors.text,
    },
    inputIcon: {
        marginLeft: 8,
    },
    sendCodeButton: {
        alignSelf: "flex-end",
        padding: 8,
    },
    sendCodeText: {
        color: colors.primary,
        fontWeight: "600",
        fontSize: 14,
    },
    resendCodeButton: {
        alignSelf: "center",
        padding: 8,
    },
    resendCodeText: {
        color: colors.muted,
        fontSize: 14,
    },
    passwordRequirements: {
        marginTop: 16,
        paddingHorizontal: 8,
        backgroundColor: colors.lightPurple,
        padding: 16,
        borderRadius: 8,
    },
    requirementTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: colors.dark,
        marginBottom: 8,
    },
    requirementText: {
        fontSize: 14,
        color: colors.dark,
        marginBottom: 4,
    },
    exampleText: {
        fontStyle: "italic",
        marginTop: 8,
        color: colors.primary,
    },
    nextButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        padding: 18,
        marginHorizontal: 24,
        marginBottom: 16,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    nextButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "700",
        marginRight: 8,
    },
    backButton: {
        alignSelf: "center",
        padding: 12,
    },
    backButtonText: {
        color: colors.muted,
        fontSize: 16,
        fontWeight: "600",
    },
});