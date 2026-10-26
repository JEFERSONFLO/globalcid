// ReportDriverModal.tsx
import { colors } from "@/theme/colors";
import React from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { ReportDto, Reportcreate } from "../services/report.service";

type ReportDriverModalProps = {
    visible: boolean;
    onClose: () => void;
    onSubmit: (message: string) => void;
    reservationId: string;
    report: string;
};

export const ReportDriverModal: React.FC<ReportDriverModalProps> = ({
    visible,
    onClose,
    reservationId,
    onSubmit,
    report,
}) => {
    const [reportMessage, setReportMessage] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const handleSubmit = async () => {
        if (!reportMessage.trim()) return;

        try {
            setLoading(true);
            const data: ReportDto = {
                id: reservationId,
                message: reportMessage.trim(),
            };

            await Reportcreate(data);
            onSubmit(reportMessage.trim());
            setReportMessage("");
            onClose();
        } catch (error) {
            console.error("Error al enviar reporte:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        onClose();
        setReportMessage("");
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={handleCancel}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Reportar Conductor</Text>
                        <Text style={styles.modalSubtitle}>
                            Describe el problema o inconveniente que has tenido con el
                            conductor
                        </Text>
                    </View>

                    <TextInput
                        style={styles.reportInput}
                        multiline={true}
                        numberOfLines={6}
                        placeholder="Escribe tu mensaje aquí..."
                        value={report ? report : reportMessage}
                        onChangeText={setReportMessage}
                        textAlignVertical="top"
                        editable={!report}
                    />

                    <View style={styles.modalActions}>
                        <TouchableOpacity
                            style={styles.modalButtonSecondary}
                            onPress={handleCancel}
                        >
                            <Text style={styles.modalButtonTextSecondary}>Cancelar </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.submitButton, (report || loading) && { opacity: 0.6 }]}
                            onPress={handleSubmit}
                            disabled={!!report || loading}
                        >
                            <Text style={styles.submitText}>
                                {loading ? "Enviando..." : "Enviar reporte"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "center",
        alignItems: "center",
        padding: 16,
    },
    modalContent: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 20,
        width: "100%",
        alignItems: "center",
    },
    modalHeader: {
        alignItems: "center",
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 6,
    },
    modalSubtitle: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        lineHeight: 18,
    },
    reportInput: {
        width: "100%",
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        padding: 14,
        fontSize: 14,
        marginBottom: 20,
        minHeight: 100,
        color: colors.text,
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
    },
    modalButtonSecondary: {
        flex: 1,
        padding: 14,
        alignItems: "center",
        marginRight: 8,
    },
    modalButtonTextSecondary: {
        color: colors.muted,
        fontSize: 14,
        fontWeight: "600",
    },
    modalButtonPrimary: {
        flex: 1,
        backgroundColor: colors.primary,
        padding: 14,
        alignItems: "center",
        borderRadius: 10,
        marginLeft: 8,
    },
    modalButtonTextPrimary: {
        color: colors.white,
        fontSize: 14,
        fontWeight: "600",
    },
    button: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginLeft: 8,
    },
    cancelButton: {
        backgroundColor: colors.gray,
    },
    submitButton: {
        backgroundColor: colors.primary,
    },
    cancelText: {
        color: colors.black,
    },
    submitText: {
        color: colors.white,
        fontWeight: "600",
    },
});
