import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle, Clock, DollarSign, MapPin, Package, User, FileText } from "lucide-react-native";
import React from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function PackageSuccess() {
    const params = useLocalSearchParams();

    const {
        busId,
        origin,
        destination,
        date,
        departureTime,
        arrivalTime,
        busName,
        packageDescription,
        weight,
        dimensions,
        senderInfo,
        receiverInfo,
        totalPrice,
        dniNumber,
    } = params;

    // Parsear datos JSON
    const parsedDimensions = dimensions ? JSON.parse(dimensions as string) : {};
    const parsedSenderInfo = senderInfo ? JSON.parse(senderInfo as string) : {};
    const parsedReceiverInfo = receiverInfo ? JSON.parse(receiverInfo as string) : {};

    const handleGoHome = () => {
        router.replace("/(tabs)");
    };

    const handleNewPackage = () => {
        router.back();
    };

    return (
        <View style={styles.container}>
            <Header title="Encomienda Confirmada" white={true} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Icono de confirmación */}
                <View style={styles.confirmationIcon}>
                    <CheckCircle size={80} color={colors.primary} />
                </View>

                <Text style={styles.title}>¡Encomienda Confirmada!</Text>
                <Text style={styles.subtitle}>
                    Tu encomienda ha sido programada exitosamente
                </Text>

                {/* Número de DNI registrado */}
                <View style={styles.dniCard}>
                    <FileText size={24} color={colors.primary} />
                    <View style={styles.dniInfo}>
                        <Text style={styles.dniLabel}>DNI para retiro:</Text>
                        <Text style={styles.dniNumber}>{dniNumber}</Text>
                    </View>
                </View>

                {/* Resumen del envío */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Resumen del Envío</Text>

                    <View style={styles.infoRow}>
                        <Package size={16} color="#666" />
                        <Text style={styles.infoText}>{packageDescription}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <MapPin size={16} color="#666" />
                        <Text style={styles.infoText}>
                            {origin} → {destination}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Clock size={16} color="#666" />
                        <Text style={styles.infoText}>
                            {date} • {departureTime}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <DollarSign size={16} color="#666" />
                        <Text style={styles.infoText}>Total pagado: ${totalPrice}</Text>
                    </View>
                </View>

                {/* Instrucciones */}
                <View style={styles.instructionsCard}>
                    <Text style={styles.instructionsTitle}>
                        Instrucciones importantes
                    </Text>
                    <Text style={styles.instructionsText}>
                        • Presenta el DNI {dniNumber} para retirar la encomienda{"\n"}
                        • Llega al terminal 45 minutos antes de la salida{"\n"}
                        • El destinatario debe coincidir con el DNI registrado{"\n"}
                        • Conserva este comprobante
                    </Text>
                </View>
            </ScrollView>

            {/* Botones de acción */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.button, styles.secondaryButton]}
                    onPress={handleNewPackage}
                >
                    <Text style={styles.secondaryButtonText}>Nueva Encomienda</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.primaryButton]}
                    onPress={handleGoHome}
                >
                    <Text style={styles.primaryButtonText}>Ir al Inicio</Text>
                </TouchableOpacity>
            </View>
        </View>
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
        padding: 16,
    },
    confirmationIcon: {
        alignItems: "center",
        marginVertical: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 8,
        color: "#333",
    },
    subtitle: {
        fontSize: 16,
        textAlign: "center",
        color: "#666",
        marginBottom: 24,
    },
    dniCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f0f7ff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    dniInfo: {
        marginLeft: 12,
    },
    dniLabel: {
        fontSize: 14,
        color: "#666",
        marginBottom: 4,
    },
    dniNumber: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.primary,
    },
    card: {
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    instructionsCard: {
        backgroundColor: "#e8f4fd",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderLeftWidth: 4,
        borderLeftColor: "#2196f3",
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 12,
        color: "#333",
    },
    instructionsTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 8,
        color: "#1565c0",
    },
    instructionsText: {
        fontSize: 14,
        color: "#424242",
        lineHeight: 20,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 4,
    },
    infoText: {
        fontSize: 14,
        color: "#333",
        fontWeight: "500",
    },
    footer: {
        padding: 16,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0",
        gap: 12,
    },
    button: {
        paddingVertical: 16,
        borderRadius: 8,
        alignItems: "center",
    },
    primaryButton: {
        backgroundColor: colors.primary,
    },
    secondaryButton: {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: colors.primary,
    },
    primaryButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
    secondaryButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: "bold",
    },
});