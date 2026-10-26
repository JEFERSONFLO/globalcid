import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    Alert,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { NoticeDriver } from "../services/report.service";
import { useTripDetails } from "../hook/useTripDetails";



type Route = {
    id: string;
    driverNotice: boolean;
};

type ModalConfirmProps = {
    visible: boolean;
    onClose: () => void;
    route?: Route;
    reservationId: string
    refreshTrip: () => Promise<void>;
};

function ModalConfirm({ visible, onClose, route, reservationId, refreshTrip }: ModalConfirmProps) {
    const [loading, setLoading] = useState(false);

    const handleConfirmNotification = async () => {

        if (!reservationId) return;

        try {
            setLoading(true);
            const res = await NoticeDriver(reservationId);
            console.log('respuesta de notificar driver.', res, "id de la ruta", reservationId)
            onClose()
            await refreshTrip();
        } catch (error) {
            Alert.alert("Error", "Error al notificar al conductor.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.confirmationModalContainer}>
                <View style={styles.confirmationModalContent}>
                    <View style={styles.confirmationHeader}>
                        <View style={styles.confirmationIconContainer}>
                            <MaterialIcons name="warning" size={24} color={colors.white} />
                        </View>
                        <Text style={styles.confirmationTitle}>Confirmar notificación</Text>
                    </View>

                    <View style={styles.confirmationBody}>
                        <Text style={styles.confirmationText}>
                            ¿Estás seguro de que deseas notificar al conductor que ya estás en
                            el punto de espera?
                        </Text>
                        <Text style={styles.confirmationSubtext}>
                            Esta acción no se puede deshacer.
                        </Text>
                    </View>

                    <View style={styles.confirmationFooter}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onClose}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cancelButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.confirmNotifyButton}
                            onPress={handleConfirmNotification}
                            activeOpacity={0.8}
                        >
                            <MaterialIcons
                                name="notifications"
                                size={18}
                                color={colors.white}
                                style={styles.buttonIcon}
                            />
                            <Text style={styles.confirmNotifyButtonText}>
                                {loading ? "Enviando..." : "Sí, notificar"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

export default ModalConfirm;
const styles = StyleSheet.create({
    // Estilos para el modal de confirmación
    confirmationModalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        padding: 20,
    },
    confirmationModalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        width: "100%",
        maxWidth: 350,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    confirmationHeader: {
        flexDirection: "row",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    confirmationIconContainer: {
        backgroundColor: colors.warning,
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    confirmationTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: "700",
        color: colors.text,
    },
    confirmationBody: {
        padding: 20,
    },
    confirmationText: {
        fontSize: 16,
        color: colors.text,
        lineHeight: 22,
        marginBottom: 8,
        textAlign: "center",
    },
    confirmationSubtext: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        lineHeight: 20,
    },
    confirmationFooter: {
        flexDirection: "row",
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: colors.light,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
    },
    cancelButtonText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },
    confirmNotifyButton: {
        flex: 1,
        backgroundColor: colors.secondary,
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
    },
    confirmNotifyButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "600",
    },
    buttonIcon: {
        marginRight: 8,
    },
});
