import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    Alert,
    Dimensions,
    Linking,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import Header from "@/components/Header";
import HelpModal from "../components/HelpModal";
import SubscriptionCard from "../components/SubscriptionCard";
import { useSubscription } from "../hooks/useSubscription";
import { useSubscriptions } from "../hooks/useSubscriptions";
import { SubscriptionPlan } from "../types/types.subscription";
const { width } = Dimensions.get("window");
const isSmallScreen = width < 375;

const SubscriptionScreen = () => {
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(
        null
    );
    const [showHelpModal, setShowHelpModal] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [payerEmail, setPayerEmail] = useState("");
    const {
        mutateAsync,
        isPending: loading,
        error: errorSubs,
    } = useSubscription();
    const {
        data: subscriptionPlans = [],
        isLoading: loadingPlans,
        error: errorPlans,
    } = useSubscriptions();
    const handleSelectPlan = (plan: SubscriptionPlan) => {
        setSelectedPlan(plan);
    };

    const handleSubscribe = () => {
        if (!selectedPlan) {
            Alert.alert("Error", "Por favor selecciona un plan de suscripción");
            return;
        }
        setShowEmailModal(true);
    };

    const confirmSubscribe = async () => {
        if (!payerEmail) {
            Alert.alert("Error", "Ingresa tu correo");
            return;
        }

        try {
            const response = await mutateAsync({
                payer_email: payerEmail,
                subscriptionId: Number(selectedPlan?.id),
            });

            if (response?.init_point) {
                Linking.openURL(response.init_point);
                setShowEmailModal(false);
            } else {
                Alert.alert("Error", "No se pudo iniciar el pago");
            }
        } catch {
            Alert.alert(
                "Error",
                errorSubs?.message || "Error creando suscripción"
            );
        }
    };

    return (
        <>
            <StatusBar
                backgroundColor={colors.primary}
                barStyle="light-content"
            />
            <Header
                title="Subscribete ahora"

            />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>Suscripciones Disponibles</Text>
                        <TouchableOpacity
                            style={styles.helpButton}
                            onPress={() => setShowHelpModal(true)}
                        >
                            <Ionicons
                                name="help-circle-outline"
                                size={24}
                                color={colors.primary}
                            />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.subtitle}>
                        Elige el plan que mejor se adapte a tus necesidades. La renovación
                        es automática cada mes.
                    </Text>
                </View>

                <View style={styles.plansContainer}>
                    <View style={styles.plansContainer}>
                        {subscriptionPlans.map((plan: SubscriptionPlan) => (
                            <SubscriptionCard
                                key={plan.id}
                                plan={plan}
                                isSelected={selectedPlan?.id === plan.id}
                                onSelect={handleSelectPlan}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.infoSection}>
                    <Text style={styles.infoTitle}>Información Importante</Text>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoIcon}>📅</Text>
                        <Text style={styles.infoText}>
                            Los viajes no utilizados no se acumulan al siguiente mes
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoIcon}>🔄</Text>
                        <Text style={styles.infoText}>
                            Puedes cambiar de plan en cualquier momento
                        </Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoIcon}>💎</Text>
                        <Text style={styles.infoText}>
                            Si agotas tus viajes, puedes comprar paquetes adicionales
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.subscribeButton,
                        !selectedPlan && styles.subscribeButtonDisabled,
                    ]}
                    onPress={handleSubscribe}
                    disabled={!selectedPlan}
                >
                    <Text style={styles.subscribeButtonText}>
                        {selectedPlan
                            ? `Suscribirse por S/ ${selectedPlan.price}`
                            : "Selecciona un plan"}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.footerNote}>
                    Al suscribirte, aceptas el cobro automático mensual hasta que canceles
                    la suscripción
                </Text>
            </View>

            {/* Modal para ingresar email */}
            <Modal
                transparent
                visible={showEmailModal}
                animationType="fade"
                onRequestClose={() => setShowEmailModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Ingresar correo</Text>
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => setShowEmailModal(false)}
                            >
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalBody}>
                            <Text style={{ marginBottom: 8, color: colors.text }}>
                                Correo electrónico del pagador:
                            </Text>
                            <TextInput
                                value={payerEmail}
                                onChangeText={setPayerEmail}
                                placeholder="ejemplo@correo.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                style={{
                                    borderWidth: 1,
                                    borderColor: colors.border,
                                    borderRadius: 10,
                                    padding: 12,
                                    color: colors.text,
                                }}
                            />
                        </View>
                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={confirmSubscribe}
                                disabled={loading}
                            >
                                <Text style={styles.modalButtonText}>
                                    {loading ? "Procesando..." : "Confirmar suscripción"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <HelpModal
                visible={showHelpModal}
                onClose={() => setShowHelpModal(false)}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContent: {
        padding: isSmallScreen ? 12 : 16,
        paddingBottom: 120,
    },
    header: {
        marginBottom: 24,
    },
    titleContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    title: {
        fontSize: isSmallScreen ? 22 : 24,
        fontWeight: "bold",
        color: colors.primary,
        flex: 1,
    },
    helpButton: {
        padding: 4,
        marginLeft: 8,
    },
    subtitle: {
        fontSize: isSmallScreen ? 13 : 14,
        color: colors.muted,
        lineHeight: 20,
    },
    plansContainer: {
        gap: isSmallScreen ? 12 : 16,
    },
    card: {
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        padding: isSmallScreen ? 16 : 20,
        borderWidth: 2,
        borderColor: colors.border,
        position: "relative",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    cardSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.lightPurple,
        shadowColor: colors.primary,
        shadowOpacity: 0.2,
        elevation: 5,
    },
    popularCard: {
        borderColor: colors.info,
    },
    popularBadge: {
        position: "absolute",
        top: -10,
        right: 20,
        backgroundColor: colors.info,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    popularText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: "bold",
    },
    cardHeader: {
        alignItems: "center",
        marginBottom: 16,
    },
    planName: {
        fontSize: isSmallScreen ? 18 : 20,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 8,
    },
    priceContainer: {
        alignItems: "center",
    },
    price: {
        fontSize: isSmallScreen ? 24 : 28,
        fontWeight: "bold",
        color: colors.primary,
    },
    duration: {
        fontSize: 12,
        color: colors.muted,
        marginTop: 2,
    },
    cardBody: {
        marginBottom: 16,
    },
    feature: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    featureIcon: {
        fontSize: 16,
        marginRight: 12,
        width: 24,
    },
    featureText: {
        fontSize: isSmallScreen ? 13 : 14,
        color: colors.text,
        flex: 1,
    },
    cardFooter: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 12,
    },
    description: {
        fontSize: 12,
        color: colors.muted,
        fontStyle: "italic",
        textAlign: "center",
    },
    infoSection: {
        marginTop: 32,
        backgroundColor: colors.lightPurple,
        padding: isSmallScreen ? 14 : 16,
        borderRadius: 12,
    },
    infoTitle: {
        fontSize: isSmallScreen ? 15 : 16,
        fontWeight: "bold",
        color: colors.dark,
        marginBottom: 12,
    },
    infoItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 10,
    },
    infoIcon: {
        marginRight: 10,
        marginTop: 2,
        fontSize: 14,
    },
    infoText: {
        fontSize: isSmallScreen ? 12 : 13,
        color: colors.text,
        flex: 1,
        lineHeight: 18,
    },
    footer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        padding: isSmallScreen ? 12 : 16,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: -2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 5,
    },
    subscribeButton: {
        backgroundColor: colors.primary,
        padding: isSmallScreen ? 14 : 16,
        borderRadius: 12,
        alignItems: "center",
        marginBottom: 8,
        shadowColor: colors.primary,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    subscribeButtonDisabled: {
        backgroundColor: colors.mediumGray,
        shadowOpacity: 0,
        elevation: 0,
    },
    subscribeButtonText: {
        color: colors.white,
        fontSize: isSmallScreen ? 15 : 16,
        fontWeight: "bold",
    },
    footerNote: {
        fontSize: 10,
        color: colors.muted,
        textAlign: "center",
        lineHeight: 14,
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 20,
        width: "100%",
        maxHeight: "80%",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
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
        color: colors.text,
        flex: 1,
    },
    closeButton: {
        padding: 4,
    },
    modalBody: {
        padding: 20,
        maxHeight: 400,
    },
    helpItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 20,
    },
    helpIconContainer: {
        marginRight: 15,
    },
    helpIcon: {
        fontSize: 20,
        width: 30,
        textAlign: "center",
    },
    helpTextContainer: {
        flex: 1,
    },
    helpTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 4,
    },
    helpDescription: {
        fontSize: 14,
        color: colors.muted,
        lineHeight: 20,
    },
    modalFooter: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    modalButton: {
        backgroundColor: colors.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
    },
    modalButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
    },
});

export default SubscriptionScreen;
