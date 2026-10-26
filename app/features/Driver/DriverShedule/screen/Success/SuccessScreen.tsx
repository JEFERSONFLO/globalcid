import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { useLocalSearchParams } from "expo-router";

import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function SuccessScreen() {
    const {
        reservationId,
        seatNumbers,
        driverName,
        route,
        departureTime,
        totalAmount,
    } = useLocalSearchParams();

    // Datos de ejemplo en caso de que no vengan por parámetros
    const reservationData = {
        id: (reservationId as string) || "RES-123456",
        seats: (seatNumbers as string) || "A1, A2, A3",
        driver: (driverName as string) || "Juan Pérez",
        route: (route as string) || "Lima - Arequipa",
        departure: (departureTime as string) || "08:00 AM",
        date: new Date().toLocaleDateString("es-ES", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        }),
        amount: (totalAmount as string) || "S/ 150.00",
        paymentMethod: "Tarjeta Visa ****1234",
    };

    const handleReturnToStore = () => { };

    const handleViewReservation = () => { };

    return (
        <View style={styles.container}>
            <Header title="Confirmación de Reserva" white />

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Icono de éxito */}
                <View style={styles.successIconContainer}>
                    <View style={styles.successIcon}>
                        <Text style={styles.successIconText}>✓</Text>
                    </View>
                </View>

                {/* Título de confirmación */}
                <Text style={styles.title}>¡Reserva Confirmada!</Text>
                <Text style={styles.subtitle}>
                    Tu reserva ha sido procesada exitosamente
                </Text>

                {/* Card de información de la reserva */}
                <View style={styles.reservationCard}>
                    <Text style={styles.cardTitle}>Detalles de la Reserva</Text>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>N° de Reserva:</Text>
                        <Text style={styles.detailValue}>{reservationData.id}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Asientos:</Text>
                        <Text style={styles.detailValue}>{reservationData.seats}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Conductor:</Text>
                        <Text style={styles.detailValue}>{reservationData.driver}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Ruta:</Text>
                        <Text style={styles.detailValue}>{reservationData.route}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Fecha:</Text>
                        <Text style={styles.detailValue}>{reservationData.date}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Hora de salida:</Text>
                        <Text style={styles.detailValue}>{reservationData.departure}</Text>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Total pagado:</Text>
                        <Text style={styles.totalAmount}>{reservationData.amount}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Método de pago:</Text>
                        <Text style={styles.detailValue}>
                            {reservationData.paymentMethod}
                        </Text>
                    </View>
                </View>

                {/* Información adicional */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Información importante</Text>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoBullet}>•</Text>
                        <Text style={styles.infoText}>
                            Presenta tu código de reserva al abordar el bus
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoBullet}>•</Text>
                        <Text style={styles.infoText}>
                            Llega al terminal 30 minutos antes de la salida
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoBullet}>•</Text>
                        <Text style={styles.infoText}>
                            Puedes cancelar hasta 2 horas antes del viaje
                        </Text>
                    </View>
                </View>

                {/* Botón para ver reserva */}
                <TouchableOpacity
                    style={styles.viewReservationButton}
                    onPress={handleViewReservation}
                >
                    <Text style={styles.viewReservationButtonText}>
                        Ver detalles de la reserva
                    </Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Footer con botón principal */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={handleReturnToStore}
                >
                    <Text style={styles.primaryButtonText}>Regresar a la Tienda</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 16,
        paddingBottom: 100,
    },
    successIconContainer: {
        alignItems: "center",
        marginVertical: 24,
    },
    successIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.success,
        justifyContent: "center",
        alignItems: "center",
        elevation: 4,
        shadowColor: colors.success,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    successIconText: {
        color: colors.white,
        fontSize: 36,
        fontWeight: "bold",
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: colors.text,
        textAlign: "center",
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: colors.text + "80",
        textAlign: "center",
        marginBottom: 32,
    },
    reservationCard: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        elevation: 4,
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    detailLabel: {
        fontSize: 14,
        color: colors.text + "80",
        flex: 1,
    },
    detailValue: {
        fontSize: 14,
        color: colors.text,
        fontWeight: "500",
        flex: 1,
        textAlign: "right",
    },
    totalAmount: {
        fontSize: 18,
        color: colors.primary,
        fontWeight: "bold",
        textAlign: "right",
    },
    separator: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 16,
    },
    infoCard: {
        backgroundColor: colors.primary + "10",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 12,
    },
    infoItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 8,
    },
    infoBullet: {
        color: colors.primary,
        fontSize: 16,
        marginRight: 8,
        marginTop: 1,
    },
    infoText: {
        fontSize: 14,
        color: colors.text + "80",
        flex: 1,
        lineHeight: 20,
    },
    viewReservationButton: {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        marginBottom: 20,
    },
    viewReservationButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: "600",
    },
    footer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        elevation: 4,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "600",
    },
});
