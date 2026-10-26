import { colors } from "@/theme/colors";
import * as MediaLibrary from "expo-media-library";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import {
    AlertCircle,
    Bus,
    Calendar,
    CheckCircle,
    Clock,
    Clock4,
    MapPin,
    Package,
    Ticket,
    XCircle
} from "lucide-react-native";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { captureRef, ViewShotRef } from "react-native-view-shot";
import { usePaymentRetry, useReservationBusId } from "../../hooks/useReservationBusId";
import TicketModal from "../components/TicketModal";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Mapeo de estados de reserva
const STATUS_CONFIG = {
    PENDING: {
        title: "¡Reserva Pendiente!",
        subtitle: "Tu reserva está en revisión o falta completar el pago",
        iconColor: colors.warning,
        ticketStatus: "PENDIENTE",
        ticketStatusColor: colors.warning,
        IconComponent: Clock4,
    },
    ACCEPTED: {
        title: "¡Reserva Confirmada!",
        subtitle: "Tu reserva se ha realizado exitosamente",
        iconColor: colors.success,
        ticketStatus: "CONFIRMADO",
        ticketStatusColor: colors.success,
        IconComponent: CheckCircle,
    },
    DENIED: {
        title: "Reserva Denegada",
        subtitle: "Tu reserva ha sido denegada",
        iconColor: colors.error,
        ticketStatus: "DENEGADO",
        ticketStatusColor: colors.error,
        IconComponent: XCircle,
    },
    REJECTED: {
        title: "Reserva Rechazada",
        subtitle: "Tu reserva ha sido rechazada",
        iconColor: colors.error,
        ticketStatus: "RECHAZADO",
        ticketStatusColor: colors.error,
        IconComponent: AlertCircle,
    },
};

export default function ReservationDetailsScreen() {
    const router = useRouter();
    const { idReservation } = useLocalSearchParams();
    const { data, isLoading, isError } = useReservationBusId(
        idReservation as string
    );
    const [modalVisible, setModalVisible] = useState(false);
    const viewShotRef = useRef<ViewShotRef>(null);

    const handleContinue = () => router.push("/");
    const { mutate: retryPayemntMutation } = usePaymentRetry();
    const handleReintentarPago = () => {
        const id = idReservation as string
        retryPayemntMutation(id, {
            onSuccess: (data) => {
                // Abrir URL de checkout
                if (data?.checkoutUrl) {
                    Linking.openURL(data.checkoutUrl).catch((err) =>
                        console.error("No se pudo abrir la URL:", err)
                    );
                }
            }
        })
        console.log("Reintentar pago para reserva:", idReservation);
    };

    const handleDownloadTicket = async () => {
        try {
            const uri = await captureRef(viewShotRef, { format: "png", quality: 1 });
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status === "granted") {
                const asset = await MediaLibrary.createAssetAsync(uri);
                await Sharing.shareAsync(asset.uri);
            } else {
                alert("Permiso denegado para acceder a la galería");
            }
        } catch (error) {
            console.error("Error al guardar el ticket:", error);
            alert("No se pudo guardar el ticket");
        }
    };

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (isError || !data) {
        return (
            <View style={styles.centered}>
                <Text style={{ color: colors.error }}>Error al cargar la reserva.</Text>
            </View>
        );
    }

    const { seatsReserved, totalPrice, bus, encomienda, encomiendas, busAvailability, status } = data;
    const { name: busName, route } = bus;

    // Obtener configuración según el estado de la reserva
    const statusConfig = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.PENDING;
    const StatusIcon = statusConfig.IconComponent;

    // Verificación segura para reservedSeats
    const seatNamesArray = seatsReserved && Array.isArray(seatsReserved)
        ? seatsReserved.map((s) => s?.seat?.name).filter(Boolean)
        : [];
    const totalPago = Number(totalPrice) + Number(busAvailability.encomiendaCost);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <StatusIcon size={64} color={statusConfig.iconColor} />
                <Text style={styles.title}>{statusConfig.title}</Text>
                <Text style={styles.subtitle}>
                    {statusConfig.subtitle}
                </Text>
            </View>

            {/* Información principal */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Detalles del Viaje</Text>
                <View style={styles.statusBadge}>
                    <Text style={[styles.statusText, { color: statusConfig.iconColor }]}>
                        Estado: {statusConfig.ticketStatus}
                    </Text>
                </View>
                <View style={styles.infoRow}>
                    <MapPin size={20} color={colors.primary} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Ruta</Text>
                        <Text style={styles.infoValue}>{route?.name || "No disponible"}</Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Calendar size={20} color={colors.primary} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Terminal de salida</Text>
                        <Text style={styles.infoValue}>
                            {busAvailability?.departureTerminal?.address || "No disponible"}
                        </Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Clock size={20} color={colors.primary} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Horario</Text>
                        <Text style={styles.infoValue}>
                            Salida: {busAvailability?.departureTime || "No disponible"}
                            {"\n"}
                            Llegada: {busAvailability?.arrivalTime || "No disponible"}
                        </Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Bus size={20} color={colors.primary} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Autobús</Text>
                        <Text style={styles.infoValue}>
                            {busName || "No disponible"}
                            {"\n"}Duración: {busAvailability?.durationMinutes || "N/A"} hrs
                        </Text>
                    </View>
                </View>
            </View>

            {/* Asientos */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Asientos Reservados</Text>
                <View style={styles.seatsContainer}>
                    {seatNamesArray.length > 0 ? (
                        seatNamesArray.map((name, index) => (
                            <View key={index} style={styles.seatChip}>
                                <Text style={styles.seatText}>Asiento {name}</Text>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noSeats}>No se seleccionaron asientos.</Text>
                    )}
                </View>
                <Text style={styles.seatsCount}>Total: {seatsReserved || 0} asiento(s)</Text>
            </View>

            {/* Encomiendas - Solo se muestra si hay encomiendas */}
            {encomienda && encomiendas && encomiendas.length > 0 && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Encomiendas</Text>
                    <View style={styles.encomiendaInfo}>
                        <Package size={20} color={colors.primary} />
                        <Text style={styles.encomiendaCount}>
                            {encomiendas.length} encomienda{encomiendas.length !== 1 ? 's' : ''} registrada{encomiendas.length !== 1 ? 's' : ''}
                        </Text>
                    </View>

                    {encomiendas.map((encomiendaItem, index) => (
                        <View key={encomiendaItem.id} style={styles.encomiendaItem}>
                            <Text style={styles.encomiendaItemTitle}>
                                Encomienda {index + 1}
                            </Text>
                            <View style={styles.encomiendaDetails}>
                                <View style={styles.encomiendaRow}>
                                    <Text style={styles.encomiendaLabel}>DNI:</Text>
                                    <Text style={styles.encomiendaValue}>{encomiendaItem.dni}</Text>
                                </View>
                                <View style={styles.encomiendaRow}>
                                    <Text style={styles.encomiendaLabel}>Descripción:</Text>
                                    <Text style={styles.encomiendaValue}>{encomiendaItem.descripcion}</Text>
                                </View>
                                <View style={styles.encomiendaRow}>
                                    <Text style={styles.encomiendaLabel}>Palabra Secreta:</Text>
                                    <Text style={styles.encomiendaValue}>{encomiendaItem.palabraSecreta}</Text>
                                </View>
                            </View>
                        </View>
                    ))}

                    {busAvailability?.encomiendaCost && (
                        <View style={styles.encomiendaCost}>
                            <Text style={styles.encomiendaCostLabel}>Costo adicional por encomienda:</Text>
                            <Text style={styles.encomiendaCostValue}>S/ {busAvailability.encomiendaCost}</Text>
                        </View>
                    )}
                </View>
            )}

            {/* Pago */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Resumen de Pago</Text>
                <View style={[styles.paymentRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>S/ {totalPago || "0"}</Text>
                </View>
            </View>

            {/* Botones - Solo mostrar para reservas aceptadas/pendientes */}
            {(status === "ACCEPTED" || status === "PENDING") && (
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={() => setModalVisible(true)}
                    >
                        <Ticket size={20} color={colors.white} />
                        <Text style={styles.primaryButtonText}>Ver Ticket</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.secondaryButton]}
                        onPress={handleContinue}
                    >
                        <Text style={styles.secondaryButtonText}>Volver al Inicio</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Botones para reservas denegadas/rechazadas */}
            {(status === "DENIED" || status === "REJECTED") && (
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.secondaryButton]}
                        onPress={handleContinue}
                    >
                        <Text style={styles.secondaryButtonText}>Volver al Inicio</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Botón de reintentar pago solo para estado PENDING */}
            {status === "PENDING" && (
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.reintentarButton]}
                        onPress={handleReintentarPago}
                    >
                        <Text style={styles.reintentarButtonText}>Reintentar Pago</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Modal con Ticket Optimizado */}
            <TicketModal
                modalVisible={modalVisible}
                setModalVisible={setModalVisible}
                viewShotRef={viewShotRef}
                handleDownloadTicket={handleDownloadTicket}
                data={data}
                statusConfig={statusConfig}
                route={route}
                busName={busName}
                busAvailability={busAvailability}
                encomienda={encomienda}
                encomiendas={encomiendas}
                seatNamesArray={seatNamesArray}
                seatsReserved={seatsReserved}
                totalPago={totalPago}
                styles={styles}
            />
        </ScrollView>
    );
}

// Estilos actualizados
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
        alignItems: "center",
        paddingVertical: 32,
        backgroundColor: colors.white,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: colors.primary,
        marginVertical: 10,
    },
    subtitle: { fontSize: 16, color: colors.muted, textAlign: "center" },
    card: {
        backgroundColor: colors.cardBackground,
        marginHorizontal: 16,
        marginBottom: 16,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.primary,
        marginBottom: 16,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        marginBottom: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: colors.lightGray,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    infoRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 20 },
    infoContent: { flex: 1, marginLeft: 12 },
    infoLabel: { fontSize: 14, color: colors.muted, marginBottom: 4 },
    infoValue: { fontSize: 16, color: colors.text, fontWeight: "500" },
    seatsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 12,
    },
    seatChip: {
        backgroundColor: colors.lightPurple,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    seatText: { color: colors.primary, fontWeight: "500", fontSize: 14 },
    seatsCount: { fontSize: 14, color: colors.muted, textAlign: "center" },

    // Estilos para encomiendas
    encomiendaInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        gap: 8,
    },
    encomiendaCount: {
        fontSize: 16,
        color: colors.primary,
        fontWeight: "500",
    },
    encomiendaItem: {
        backgroundColor: colors.lightGray,
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary,
    },
    encomiendaItemTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: colors.primary,
        marginBottom: 8,
    },
    encomiendaDetails: {
        gap: 6,
    },
    encomiendaRow: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    encomiendaLabel: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: "500",
        width: 120,
    },
    encomiendaValue: {
        fontSize: 12,
        color: colors.text,
        flex: 1,
        fontWeight: "500",
    },
    encomiendaCost: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    encomiendaCostLabel: {
        fontSize: 14,
        color: colors.muted,
        fontWeight: "500",
    },
    encomiendaCostValue: {
        fontSize: 16,
        color: colors.primary,
        fontWeight: "bold",
    },

    paymentRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    totalRow: {
        borderBottomWidth: 0,
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    totalLabel: { fontSize: 16, fontWeight: "bold", color: colors.primary },
    totalValue: { fontSize: 18, fontWeight: "bold", color: colors.primary },
    actionsContainer: { padding: 16, gap: 12 },
    button: {
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
    },
    primaryButton: { backgroundColor: colors.primary },
    secondaryButton: {
        backgroundColor: colors.white,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    reintentarButton: {
        backgroundColor: colors.warning,
    },
    primaryButtonText: { color: colors.white, fontSize: 16, fontWeight: "bold" },
    secondaryButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: "bold",
    },
    reintentarButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
    },
    noSeats: { color: colors.muted, textAlign: "center", fontSize: 14 },
    noSeatsTicket: {
        color: colors.muted,
        textAlign: "center",
        fontSize: 10,
        fontStyle: 'italic'
    },
    centered: { flex: 1, justifyContent: "center", alignItems: "center" },

    // Modal Optimizado
    modalOverlay: {
        flex: 1,
        height: "190%",
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.6)",
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: screenHeight * 0.85,
        width: "100%",
        height: "120%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.primary,
    },
    closeIcon: {
        padding: 4,
    },
    ticketScrollView: {
        flex: 1,
    },
    ticketScrollContent: {
        padding: 16,
    },
    ticketContainer: {
        backgroundColor: colors.white,
        borderWidth: 2,
        borderColor: colors.primary,
        borderRadius: 12,
        overflow: "hidden",
        minHeight: 400,
    },
    ticketHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: colors.primary,
        padding: 12,
    },
    ticketLogo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    ticketLogoText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
    },
    ticketStatus: {
        color: colors.white,
        fontSize: 10,
        fontWeight: "bold",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    reservationCodeContainer: {
        alignItems: "center",
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    reservationCodeLabel: {
        fontSize: 9,
        color: colors.muted,
        fontWeight: "500",
        marginBottom: 2,
        letterSpacing: 0.5,
    },
    reservationCode: {
        fontSize: 16,
        color: colors.primary,
        fontWeight: "bold",
        letterSpacing: 1,
    },
    ticketSection: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    ticketSectionTitle: {
        fontSize: 10,
        color: colors.muted,
        fontWeight: "bold",
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    compactInfoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    compactInfo: {
        flex: 1,
        paddingHorizontal: 4,
    },
    compactInfoLabel: {
        fontSize: 9,
        color: colors.muted,
        fontWeight: "500",
        marginBottom: 2,
    },
    compactInfoValue: {
        fontSize: 12,
        color: colors.text,
        fontWeight: "bold",
        marginBottom: 2,
    },
    compactInfoSmall: {
        fontSize: 9,
        color: colors.muted,
    },
    // Estilos para encomiendas en el ticket
    ticketEncomiendaSection: {
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    ticketEncomiendaCount: {
        fontSize: 10,
        color: colors.text,
        fontWeight: "500",
        textAlign: "center",
        marginBottom: 2,
    },
    ticketEncomiendaCost: {
        fontSize: 9,
        color: colors.muted,
        textAlign: "center",
        fontWeight: "500",
    },
    ticketSeatsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginBottom: 6,
        justifyContent: "center",
    },
    ticketSeat: {
        backgroundColor: colors.lightPurple,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.primary,
        minWidth: 40,
        alignItems: "center",
    },
    ticketSeatText: {
        color: colors.primary,
        fontWeight: "bold",
        fontSize: 10,
    },
    ticketSeatsCount: {
        fontSize: 10,
        color: colors.muted,
        textAlign: "center",
    },
    ticketPriceSection: {
        padding: 12,
        backgroundColor: colors.lightGray,
    },
    ticketPriceRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    ticketPriceLabel: {
        fontSize: 12,
        color: colors.text,
        fontWeight: "500",
    },
    ticketPriceValue: {
        fontSize: 18,
        color: colors.primary,
        fontWeight: "bold",
    },
    ticketFooter: {
        padding: 10,
        alignItems: "center",
        backgroundColor: colors.lightGray,
    },
    ticketFooterText: {
        fontSize: 10,
        color: colors.text,
        fontWeight: "500",
        textAlign: "center",
        marginBottom: 2,
    },
    ticketFooterNote: {
        fontSize: 9,
        color: colors.muted,
        textAlign: "center",
    },
    modalButtons: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        gap: 12,
    },
    downloadButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.primary,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 10,
        justifyContent: "center",
        gap: 8,
    },
    downloadText: {
        color: colors.white,
        fontWeight: "bold",
        fontSize: 16,
    },
    closeButton: {
        padding: 12,
        alignItems: "center",
    },
    closeText: {
        color: colors.muted,
        fontWeight: "500",
        fontSize: 14,
    },
});
