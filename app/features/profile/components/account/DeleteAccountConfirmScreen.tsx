import CustomAlert, { ButtonConfig } from "@/components/CustomAlert";
import Header from "@/components/Header";
import { useLogout } from "@/features/user/hooks/useLogout";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useValidateDeleteAccount } from "../../hooks/useDelete";


export default function DeleteAccountConfirmScreen() {
    const { validCode } = useLocalSearchParams();
    const [code, setCode] = useState((validCode as string) || "");
    const [isLoading, setIsLoading] = useState(false);
    const { mutateAsync: validateDeleteAccount, isPending } = useValidateDeleteAccount();
    const { postLogout } = useLogout();
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [alertButtons, setAlertButtons] = useState<ButtonConfig[]>([]);

    const showAlert = (title: string, message: string, buttons?: ButtonConfig[]) => {
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertButtons(buttons || [{ text: "OK", onPress: () => setAlertVisible(false) }]);
        setAlertVisible(true);
    };

    const handleConfirmDelete = async () => {
        if (!code.trim()) {
            showAlert("Error", "Por favor ingresa el código de verificación");
            return;
        }

        if (code.length !== 32) {
            showAlert("Error", "El código debe tener 32 caracteres");
            return;
        }

        setIsLoading(true);
        try {
            const data = await validateDeleteAccount(code);
            showAlert(
                "Solicitud de Eliminación Recibida",
                data?.message ||
                "Tu solicitud de eliminación de cuenta ha sido procesada. La cuenta podrá reactivarse dentro de 10 días. Pasado ese tiempo será eliminada completamente."
            );

            postLogout();
        } catch {
            showAlert("Error", "El código ingresado no es válido o ha expirado.", [
                { text: "Cerrar", onPress: () => setAlertVisible(false), mode: "danger" },
            ]);
        } finally {
            setIsLoading(false);
        }
    };



    return (
        <>
            <StatusBar backgroundColor={colors.white} barStyle="dark-content" translucent={false} />
            <Header title="Confirmar Eliminación" subtitle="Verifica tu identidad" white onBackPress={() => router.push('/(tabs)/mod/passenger/profile/profile')} />

            <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
                <View style={styles.warningCard}>
                    <Ionicons name="warning" size={48} color="#FF6B35" />
                    <Text style={styles.warningTitle}>Eliminación de Cuenta</Text>
                    <Text style={styles.warningText}>
                        Esta acción iniciará el proceso de eliminación. La cuenta podrá reactivarse dentro de 10 días. Pasado ese tiempo será eliminada totalmente.
                    </Text>
                    <View style={styles.reactivationNote}>
                        <Ionicons name="time-outline" size={16} color="#666" />
                        <Text style={styles.reactivationText}>Período de reactivación: 10 días</Text>
                    </View>
                </View>

                <View style={styles.codeContainer}>
                    <Text style={styles.codeTitle}>Ingresa el código de verificación</Text>
                    <Text style={styles.codeSubtitle}>Enviamos un código de 32 caracteres a tu correo electrónico</Text>

                    <TextInput
                        style={styles.codeInput}
                        value={code}
                        onChangeText={setCode}
                        placeholder="Ingresa el código de 32 caracteres"
                        placeholderTextColor="#999"
                        keyboardType="default"
                        maxLength={32}
                        autoFocus
                        editable={!isLoading && !isPending}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={styles.codeLengthText}>{code.length}/32 caracteres</Text>

                    {/*   <TouchableOpacity style={styles.resendButton} onPress={handleResendCode} disabled={isLoading}>
                        <Text style={styles.resendButtonText}>Reenviar código</Text>
                    </TouchableOpacity> */}
                </View>

                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.confirmButton, (!code.trim() || code.length !== 32 || isLoading) && styles.confirmButtonDisabled]}
                        onPress={handleConfirmDelete}
                        disabled={!code.trim() || code.length !== 32 || isLoading}
                    >
                        {isLoading || isPending ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="trash-outline" size={20} color="#fff" />
                                <Text style={styles.confirmButtonText}>CONFIRMAR ELIMINACIÓN</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {/*                     <TouchableOpacity style={styles.cancelButton} onPress={() => { }} disabled={isLoading}>
                        <Text style={styles.cancelButtonText}>Cancelar</Text>
                    </TouchableOpacity> */}
                </View>

                <View style={styles.securityNote}>
                    <Ionicons name="shield-checkmark" size={16} color="#666" />
                    <Text style={styles.securityText}>Protegemos tu seguridad en cada paso</Text>
                </View>
            </ScrollView>

            <CustomAlert visible={alertVisible} title={alertTitle} message={alertMessage} buttons={alertButtons} onClose={() => setAlertVisible(false)} />
        </>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    contentContainer: {
        padding: 24,
        paddingTop: 32,
    },
    warningCard: {
        backgroundColor: "#FFF3E0",
        borderRadius: 12,
        padding: 20,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#FFB74D",
        marginBottom: 32,
    },
    warningTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#E65100",
        marginTop: 12,
        marginBottom: 8,
        textAlign: "center",
    },
    warningText: {
        fontSize: 14,
        color: "#BF360C",
        textAlign: "center",
        lineHeight: 20,
        marginBottom: 12,
    },
    reactivationNote: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.7)",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    reactivationText: {
        fontSize: 13,
        color: "#666",
        marginLeft: 6,
        fontWeight: "500",
    },
    codeContainer: {
        alignItems: "center",
        marginBottom: 40,
    },
    codeTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#000",
        marginBottom: 8,
        textAlign: "center",
    },
    codeSubtitle: {
        fontSize: 14,
        color: "#666",
        textAlign: "center",
        marginBottom: 24,
        lineHeight: 20,
    },
    codeInput: {
        fontSize: 16,
        fontWeight: "500",
        color: "#000",
        textAlign: "center",
        borderWidth: 2,
        borderColor: "#E0E0E0",
        borderRadius: 12,
        padding: 16,
        width: "100%",
        backgroundColor: "#FAFAFA",
        fontFamily: "monospace",
        letterSpacing: 0.5,
    },
    codeLengthText: {
        fontSize: 12,
        color: "#666",
        marginTop: 8,
        textAlign: "center",
        fontStyle: "italic",
    },
    attemptsText: {
        fontSize: 13,
        color: "#666",
        marginTop: 12,
        textAlign: "center",
    },
    resendButton: {
        marginTop: 16,
        padding: 8,
    },
    resendButtonText: {
        fontSize: 14,
        color: colors.primary,
        fontWeight: "600",
    },
    actionsContainer: {
        gap: 12,
    },
    confirmButton: {
        backgroundColor: "#D32F2F",
        borderRadius: 12,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    confirmButtonDisabled: {
        backgroundColor: "#BDBDBD",
        opacity: 0.6,
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#fff",
    },
    cancelButton: {
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E0E0E0",
        backgroundColor: "#fff",
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
    },
    securityNote: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 32,
        padding: 16,
    },
    securityText: {
        fontSize: 13,
        color: "#666",
        marginLeft: 8,
    },
});
