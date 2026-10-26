import CustomAlert from "@/components/CustomAlert";
import Header from "@/components/Header";
import { useBusReservation } from "@/features/BusSeat/hook/useSeats";
import { ConfirmReservationDto } from "@/features/BusSeat/services/Reservation.service";
import { colors } from "@/theme/colors";
import { useLocalSearchParams } from "expo-router";
import {
    CreditCard,
    Edit3,
    FileText,
    Lock,
} from "lucide-react-native";
import React, { useState } from "react";
import {
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function PackageConfirmation() {
    const {
        busId,
        idRoute,
        busAvailabilityId,
        dimensions,
        senderInfo,
        receiverInfo,
        totalPrice,
    } = useLocalSearchParams();
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const { mutate: confirmReservation } = useBusReservation();

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Estados para los campos del formulario
    const [receiverDni, setReceiverDni] = useState("");
    const [packageDetailedDescription, setPackageDetailedDescription] =
        useState("");
    const [secretWord, setSecretWord] = useState("");

    // Parsear datos JSON
    const parsedDimensions = dimensions ? JSON.parse(dimensions as string) : {};
    const parsedSenderInfo = senderInfo ? JSON.parse(senderInfo as string) : {};
    const parsedReceiverInfo = receiverInfo
        ? JSON.parse(receiverInfo as string)
        : {};

    // Validar DNI
    const validateDNI = (dni: string) => {
        const dniRegex = /^\d{8}$/; // 8 dígitos para DNI peruano
        return dniRegex.test(dni);
    };

    // Validar formulario completo
    const validateForm = () => {
        if (!validateDNI(receiverDni)) {
            Alert.alert("Error", "Por favor ingresa un DNI válido (8 dígitos)");
            return false;
        }
        if (!packageDetailedDescription.trim()) {
            Alert.alert(
                "Error",
                "Por favor ingresa una descripción detallada del paquete"
            );
            return false;
        }
        if (!secretWord.trim()) {
            Alert.alert(
                "Error",
                "Por favor ingresa una palabra secreta para la entrega"
            );
            return false;
        }
        return true;
    };

    // Procesar el pago y confirmación
    const handleProcessPayment = async () => {
        if (!validateForm()) {
            return;
        }

        const missingFields: string[] = [];
        if (!busId) missingFields.push("ID del bus");
        if (!idRoute) missingFields.push("ID de la ruta");
        if (!busAvailabilityId) missingFields.push("ID de disponibilidad del bus");

        if (missingFields.length > 0) {
            console.warn(
                `No se puede confirmar la reserva. Faltan los siguientes datos: ${missingFields.join(
                    ", "
                )}`
            );
            return;
        }

        const reservationData: ConfirmReservationDto = {
            busId: String(busId),
            idRoute: String(idRoute),
            dni: String(receiverDni),
            descripcion: String(packageDetailedDescription),
            palabraSecreta: String(secretWord),
            busAvailabilityId: String(busAvailabilityId),
        };
        setIsSubmitting(true);

        confirmReservation(reservationData, {
            onSuccess: (data) => {
                console.log("✅ Reservation successful:", data);

                // Abrir URL de checkout
                if (data?.checkoutUrl) {
                    Linking.openURL(data.checkoutUrl).catch((err) =>
                        console.error("No se pudo abrir la URL:", err)
                    );
                }

                setShowSuccessAlert(true);
                setIsSubmitting(false);
            },
            onError: (error) => {
                console.error("❌ Error al confirmar reserva:", error);
                setIsSubmitting(false);
            },
        });
    };


    return (
        <>
            <View style={styles.container}>
                <Header title="Confirmar Encomienda" white={true} />

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Información de Entrega */}
                    <View style={styles.formContent}>
                        <Text style={styles.formTitle}>Información de Entrega</Text>

                        <Text style={styles.formDescription}>
                            Completa la información necesaria para la entrega de la encomienda
                        </Text>

                        {/* DNI del destinatario */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>
                                <FileText size={16} color="#666" /> DNI del Destinatario
                            </Text>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Número de DNI (8 dígitos)"
                                placeholderTextColor={colors.text}
                                value={receiverDni}
                                onChangeText={setReceiverDni}
                                keyboardType="number-pad"
                                maxLength={8}
                            />
                            <Text style={styles.inputHelp}>
                                * DNI que debe presentar la persona que recogerá la encomienda
                            </Text>
                        </View>

                        {/* Descripción detallada */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>
                                <Edit3 size={16} color="#666" /> Descripción Detallada
                            </Text>
                            <TextInput
                                style={[styles.textInput, styles.textArea]}
                                placeholder="Describe en detalle el contenido del paquete, color, marcas, características especiales, etc."
                                placeholderTextColor={colors.text}
                                value={packageDetailedDescription}
                                onChangeText={setPackageDetailedDescription}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                            />
                            <Text style={styles.inputHelp}>
                                * Esta descripción ayudará a identificar el paquete
                            </Text>
                        </View>

                        {/* Palabra secreta */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>
                                <Lock size={16} color="#666" /> Palabra Secreta
                            </Text>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Palabra o frase secreta para la entrega"
                                placeholderTextColor={colors.text}
                                value={secretWord}
                                onChangeText={setSecretWord}
                                secureTextEntry
                            />
                            <Text style={styles.inputHelp}>
                                * El destinatario debe decir esta palabra para recibir el paquete
                            </Text>
                        </View>
                    </View>
                </ScrollView>

                {/* Botón de confirmación */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.confirmButton, isSubmitting && styles.buttonDisabled]}
                        onPress={handleProcessPayment}
                        disabled={isSubmitting}
                    >
                        <CreditCard size={20} color="#fff" />
                        <Text style={styles.confirmButtonText}>
                            {isSubmitting
                                ? "Procesando..."
                                : `Confirmar`}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
            <CustomAlert
                visible={showSuccessAlert}
                title="¡Reserva Confirmada!"
                message="Tu reserva se ha realizado exitosamente. Recibirás un correo con los detalles de tu viaje."
                buttons={[
                    {
                        text: "Aceptar",
                        onPress: () => setShowSuccessAlert(false),
                        mode: "success",
                    },
                ]}
                onClose={() => setShowSuccessAlert(false)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    formContent: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 24,
        marginBottom: 16,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 12,
        textAlign: "center",
        color: colors.text,
    },
    formDescription: {
        fontSize: 16,
        textAlign: "center",
        color: colors.text,
        marginBottom: 24,
        lineHeight: 22,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 8,
        color: colors.text,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    textInput: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: "#fff",
        color: colors.text,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: "top",
    },
    inputHelp: {
        fontSize: 12,
        color: colors.text,
        marginTop: 4,
        fontStyle: "italic",
    },
    footer: {
        backgroundColor: "#fff",
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0",
    },
    confirmButton: {
        backgroundColor: colors.primary,
        paddingVertical: 16,
        borderRadius: 8,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
    },
    buttonDisabled: {
        backgroundColor: "#ccc",
    },
    confirmButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});