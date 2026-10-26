// src/components/RateDriverModal.tsx
import { colors } from "@/theme/colors";
import React, { useState } from "react";
import { Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Rating } from "react-native-ratings";
import { useRating } from "../hook/useRating";
import { useTripDetails } from "../hook/useTripDetails";

interface Props {
    visible: boolean;
    onClose: () => void;
    reservationId: string;
    forceRate?: boolean;
}

export const RateDriverModal = ({
    visible,
    onClose,
    reservationId,
    forceRate,
}: Props) => {
    const [rating, setRating] = useState(5);
    const { sendRating, loading } = useRating();
    const { refreshTrip } = useTripDetails();

    // Convierte de 1–5 a 0–100 para el backend
    const convertStarsToPercentage = (stars: number) => {
        return Math.round(stars * 20);
    };

    const handleSubmit = async () => {
        const ratingPercentage = convertStarsToPercentage(rating);
        try {
            await sendRating({
                reservationId,
                rating: ratingPercentage, // envío 0–100
            });
            onClose();
        } catch (err: any) {
            Alert.alert("Error", err?.message || "No se pudo enviar la calificación");
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={() => {
                if (!forceRate) onClose();
            }}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Califica a tu conductor</Text>
                        <Text style={styles.modalSubtitle}>
                            Tu opinión ayuda a mejorar el servicio
                        </Text>
                    </View>

                    <Rating
                        type="custom"
                        ratingColor={colors.warning}
                        ratingBackgroundColor={colors.light}
                        ratingCount={5}
                        imageSize={32}
                        onFinishRating={setRating}
                        showRating={false}
                        startingValue={5}
                        readonly={false}
                        fractions={2}
                        style={{ paddingVertical: 8 }}
                    />

                    <Text style={styles.percentageText}>
                        {convertStarsToPercentage(rating)}%
                    </Text>

                    <View style={styles.labelsContainer}>
                        <Text style={styles.label}>Muy Malo</Text>
                        <Text style={styles.label}>Malo</Text>
                        <Text style={styles.label}>Regular</Text>
                        <Text style={styles.label}>Bueno</Text>
                        <Text style={styles.label}>Excelente</Text>
                    </View>

                    <View style={styles.modalActions}>
                        <TouchableOpacity
                            style={styles.modalButtonPrimary}
                            onPress={handleSubmit}
                            disabled={loading}
                        >
                            <Text style={styles.modalButtonTextPrimary}>Enviar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

// Función auxiliar para convertir de 0–100 a estrellas (1–5)
export function convertScoreToStars(currentScore: number): number {
    return Math.round((currentScore / 100) * 5 * 10) / 10;
}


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
    percentageText: {
        fontSize: 14,
        fontWeight: "600",
        color: colors.text,
        marginVertical: 8,
    },
    labelsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
        marginTop: 4,
        paddingHorizontal: 4,
        marginBottom: 10,
    },
    label: {
        fontSize: 10,
        color: colors.text,
        textAlign: "center",
        flex: 1,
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
});
