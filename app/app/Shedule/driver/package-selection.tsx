import CustomAlert from "@/components/CustomAlert";
import Header from "@/components/Header";
import { useBusReservation } from "@/features/BusSeat/hook/useSeats";
import { ConfirmReservationDto } from "@/features/Driver/DriverShedule/service/Reservation.service";
import { colors } from "@/theme/colors";
import { useLocalSearchParams } from "expo-router";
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

export default function PackageSelectionScreen() {
    const { driverId, driverData, busId, idRoute, busAvailabilityId } =
        useLocalSearchParams();
    const driver = driverData ? JSON.parse(driverData as string) : null;
    const { mutate: confirmReservation } = useBusReservation();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [packageDetails, setPackageDetails] = useState({
        dni: "",
        description: "",
        secretWord: "",
    });
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const handlePackageReserve = () => {
        // Validar campos requeridos
        if (!packageDetails.dni.trim()) {
            return Alert.alert("Error", "Por favor ingresa el DNI del destinatario");
        }
        if (!packageDetails.description.trim()) {
            return Alert.alert("Error", "Por favor ingresa una descripción del paquete");
        }
        if (!packageDetails.secretWord.trim()) {
            return Alert.alert("Error", "Por favor ingresa una palabra clave para la entrega");
        }

        // 🔹 Preparar objeto completo para enviar al backend
        const reservationData: ConfirmReservationDto = {
            busId: busId as string,
            idRoute: idRoute as string,
            busAvailabilityId: busAvailabilityId as string, // 🔹 corregido
            dni: packageDetails.dni,
            descripcion: packageDetails.description,
            palabraSecreta: packageDetails.secretWord,
        };

        // 🔹 Mostrar en consola para ver todo lo que se envía
        console.log("=== DATOS COMPLETOS DEL PAQUETE ===");
        console.log(JSON.stringify(reservationData, null, 2));

        setIsSubmitting(true); // si tienes este estado en tu componente

        // 🔹 Enviar la reserva al backend
        confirmReservation(reservationData, {
            onSuccess: (data) => {
                console.log("✅ Reservation successful:", data);

                // Abrir checkout si existe
                if (data?.checkoutUrl) {
                    Linking.openURL(data.checkoutUrl).catch((err) =>
                        console.error("No se pudo abrir la URL:", err)
                    );
                }

                setShowSuccessAlert(true); // si tienes un alert de éxito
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
                <Header title="Envío de Paquetes" white />

                <ScrollView style={styles.scrollView}>
                    <View style={styles.infoCard}>
                        <Text style={styles.infoTitle}>Información del vehículo</Text>
                        <Text style={styles.vehicleInfo}>
                            {driver?.bus?.brand} {driver?.bus?.model} - {driver?.bus?.plate}
                        </Text>
                        <Text style={styles.departureTime}>
                            Horario: {driver?.departureTime}
                        </Text>
                    </View>

                    <View style={styles.packageDetailsSection}>
                        <Text style={styles.sectionTitle}>Información de entrega</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>DNI del Destinatario</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa el DNI (8 dígitos)"
                                value={packageDetails.dni}
                                onChangeText={(text) =>
                                    setPackageDetails((prev) => ({ ...prev, dni: text }))
                                }
                                keyboardType="numeric"
                                maxLength={8}
                            />
                            <Text style={styles.helpText}>
                                * DNI que debe presentar la persona que recogerá la encomienda
                            </Text>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Descripción del Paquete</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Describe en detalle el contenido del paquete"
                                value={packageDetails.description}
                                onChangeText={(text) =>
                                    setPackageDetails((prev) => ({ ...prev, description: text }))
                                }
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                            />
                            <Text style={styles.helpText}>
                                * Esta descripción ayudará a identificar el paquete
                            </Text>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Palabra Clave</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Palabra secreta para la entrega"
                                value={packageDetails.secretWord}
                                onChangeText={(text) =>
                                    setPackageDetails((prev) => ({ ...prev, secretWord: text }))
                                }
                                secureTextEntry
                            />
                            <Text style={styles.helpText}>
                                * El destinatario debe decir esta palabra para recibir el paquete
                            </Text>
                        </View>
                    </View>

                    <View style={styles.termsSection}>
                        <Text style={styles.termsTitle}>Términos y condiciones</Text>
                        <Text style={styles.termsText}>
                            • Peso máximo: 20kg por paquete{"\n"}• Dimensiones máximas: 40x30x30
                            cm{"\n"}• No se permiten objetos frágiles o peligrosos{"\n"}• El
                            remitente es responsable del contenido{"\n"}• El destinatario debe
                            presentar DNI y palabra clave
                        </Text>
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.reserveButton}
                        onPress={handlePackageReserve}
                    >
                        <Text style={styles.reserveButtonText}>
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
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, padding: 16 },
    infoCard: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        elevation: 4,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 8,
    },
    vehicleInfo: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.primary,
        marginBottom: 4,
    },
    departureTime: {
        fontSize: 14,
        color: colors.text + "80",
    },
    packageDetailsSection: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        elevation: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: colors.white,
        color: colors.text,
    },
    textArea: {
        height: 100,
        textAlignVertical: "top",
        color: colors.text,
    },
    helpText: {
        fontSize: 12,
        color: colors.text + "80",
        marginTop: 4,
        fontStyle: "italic",
    },
    termsSection: {
        backgroundColor: colors.white + "80",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    termsTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 8,
    },
    termsText: {
        fontSize: 12,
        color: colors.text + "80",
        lineHeight: 18,
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        backgroundColor: colors.white,
    },
    reserveButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
    },
    reserveButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "600",
    },
});
