import { colors } from "@/theme/colors";
import { Bus, Share2, X } from "lucide-react-native";
import React from "react";
import {
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import ViewShot, { ViewShotRef } from "react-native-view-shot";

interface TicketModalProps {
    modalVisible: boolean;
    setModalVisible: (visible: boolean) => void;
    viewShotRef: React.RefObject<ViewShotRef | null>;
    handleDownloadTicket: () => void;
    data: any;
    statusConfig: {
        ticketStatus: string;
        ticketStatusColor: string;
    };
    route: {
        name: string;
    };
    busName: string;
    busAvailability: {
        departureTime: string;
        departureTerminal: {
            name: string;
        };
        arrivalTime: string;
        arrivalTerminal: {
            name: string;
        };
        durationMinutes: string;
        startDate: string;
        encomiendaCost: string;
    };
    encomienda: boolean;
    encomiendas: any[];
    seatNamesArray: string[];
    seatsReserved: number;
    totalPago: number;
    styles: any; // Recibimos los estilos por props
}

const TicketModal: React.FC<TicketModalProps> = ({
    modalVisible,
    setModalVisible,
    viewShotRef,
    handleDownloadTicket,
    data,
    statusConfig,
    route,
    busName,
    busAvailability,
    encomienda,
    encomiendas,
    seatNamesArray,
    seatsReserved,
    totalPago,
    styles // Usamos los estilos de las props
}) => {
    return (
        <Modal
            visible={modalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header del Modal */}
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Tu Ticket de Viaje</Text>
                        <TouchableOpacity
                            style={styles.closeIcon}
                            onPress={() => setModalVisible(false)}
                        >
                            <X size={24} color={colors.muted} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.ticketScrollView}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.ticketScrollContent}
                    >
                        <ViewShot ref={viewShotRef} style={styles.ticketContainer}>
                            {/* Header del Ticket */}
                            <View style={styles.ticketHeader}>
                                <View style={styles.ticketLogo}>
                                    <Bus size={20} color={colors.white} />
                                    <Text style={styles.ticketLogoText}>
                                        {data?.bus?.company?.name ?? "Sin compañía"}
                                    </Text>
                                </View>
                                <Text style={[styles.ticketStatus, { backgroundColor: statusConfig.ticketStatusColor }]}>
                                    {statusConfig.ticketStatus}
                                </Text>
                            </View>

                            {/* Información del Viaje - Compacta */}
                            <View style={styles.ticketSection}>
                                <Text style={styles.ticketSectionTitle}>
                                    INFORMACIÓN DEL VIAJE
                                </Text>

                                <View style={styles.compactInfoRow}>
                                    <View style={styles.compactInfo}>
                                        <Text style={styles.compactInfoLabel}>RUTA</Text>
                                        <Text style={styles.compactInfoValue} numberOfLines={2}>
                                            {route?.name || "No disponible"}
                                        </Text>
                                    </View>
                                    <View style={styles.compactInfo}>
                                        <Text style={styles.compactInfoLabel}>BUS</Text>
                                        <Text style={styles.compactInfoValue}>{busName || "No disponible"}</Text>
                                    </View>
                                </View>

                                <View style={styles.compactInfoRow}>
                                    <View style={styles.compactInfo}>
                                        <Text style={styles.compactInfoLabel}>SALIDA</Text>
                                        <Text style={styles.compactInfoValue}>
                                            {busAvailability?.departureTime || "No disponible"}
                                        </Text>
                                        <Text style={styles.compactInfoSmall}>
                                            {busAvailability?.departureTerminal?.name || "No disponible"}
                                        </Text>
                                    </View>
                                    <View style={styles.compactInfo}>
                                        <Text style={styles.compactInfoLabel}>LLEGADA</Text>
                                        <Text style={styles.compactInfoValue}>
                                            {busAvailability?.arrivalTime || "No disponible"}
                                        </Text>
                                        <Text style={styles.compactInfoSmall}>
                                            {busAvailability?.arrivalTerminal?.name || "Destino"}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.compactInfoRow}>
                                    <View style={styles.compactInfo}>
                                        <Text style={styles.compactInfoLabel}>DURACIÓN</Text>
                                        <Text style={styles.compactInfoValue}>
                                            {busAvailability?.durationMinutes || "N/A"} hrs
                                        </Text>
                                    </View>
                                    <View style={styles.compactInfo}>
                                        <Text style={styles.compactInfoLabel}>FECHA</Text>
                                        <Text style={styles.compactInfoValue}>
                                            {busAvailability?.startDate
                                                ? new Date(busAvailability.startDate).toISOString().split("T")[0]
                                                : "No disponible"
                                            }
                                        </Text>
                                    </View>
                                </View>

                                {/* Encomiendas en el Ticket */}
                                {encomienda && encomiendas && encomiendas.length > 0 && (
                                    <View style={styles.ticketEncomiendaSection}>
                                        <Text style={styles.ticketSectionTitle}>ENCOMIENDAS</Text>
                                        <Text style={styles.ticketEncomiendaCount}>
                                            {encomiendas.length} encomienda{encomiendas.length !== 1 ? 's' : ''}
                                        </Text>
                                        {busAvailability?.encomiendaCost && (
                                            <Text style={styles.ticketEncomiendaCost}>
                                                Costo adicional: S/ {busAvailability.encomiendaCost}
                                            </Text>
                                        )}
                                    </View>
                                )}
                            </View>

                            {/* Asientos - Más Compacto */}
                            <View style={styles.ticketSection}>
                                <Text style={styles.ticketSectionTitle}>ASIENTOS</Text>
                                <View style={styles.ticketSeatsContainer}>
                                    {seatNamesArray.length > 0 ? (
                                        seatNamesArray.map((name, index) => (
                                            <View key={index} style={styles.ticketSeat}>
                                                <Text style={styles.ticketSeatText}>{name}</Text>
                                            </View>
                                        ))
                                    ) : (
                                        <Text style={styles.noSeatsTicket}>No hay asientos</Text>
                                    )}
                                </View>
                                <Text style={styles.ticketSeatsCount}>
                                    {seatsReserved || 0} asiento{seatsReserved !== 1 ? "s" : ""}
                                </Text>
                            </View>

                            {/* Precio */}
                            <View style={styles.ticketPriceSection}>
                                <View style={styles.ticketPriceRow}>
                                    <Text style={styles.ticketPriceLabel}>TOTAL PAGADO</Text>
                                    <Text style={styles.ticketPriceValue}>S/ {totalPago}</Text>
                                </View>
                            </View>

                            {/* Footer Compacto */}
                            <View style={styles.ticketFooter}>
                                <Text style={styles.ticketFooterText}>
                                    🎫 Presenta este ticket al abordar
                                </Text>
                                <Text style={styles.ticketFooterNote}>
                                    Llega 15 minutos antes
                                </Text>
                            </View>
                        </ViewShot>
                    </ScrollView>

                    {/* Botones del Modal */}
                    <View style={styles.modalButtons}>
                        <TouchableOpacity
                            style={styles.downloadButton}
                            onPress={handleDownloadTicket}
                        >
                            <Share2 color={colors.white} size={20} />
                            <Text style={styles.downloadText}>Guardar y Compartir</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setModalVisible(false)}
                        >
                            <Text style={styles.closeText}>Cerrar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default TicketModal;
