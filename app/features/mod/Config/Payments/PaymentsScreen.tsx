import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import * as Linking from "expo-linking";
import React from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useDriverMe } from "../VehicleInfo/hooks/useDriverMe";
import { useConnectMercadoPago } from "./hooks/useConnectMercadoPago";

export default function PaymentsScreen() {
    const { data: driverData, isLoading } = useDriverMe();
    const { mutate, isPending } = useConnectMercadoPago(); // ✅ Hook de React Query
    // Simular datos de saldo (en producción vendrían del backend)
    const isConnected = Boolean(driverData?.driverProfile?.mpAccount?.id);

    const paymentData = {
        connected: isConnected,
        estimatedBalance: 1250.75,
        pendingWithdrawal: 320.5,
        lastPaymentDate: "2024-01-15",
    };
    const handleConnectMercadoPago = () => {
        Alert.alert(
            "Conectar Mercado Pago",
            "Serás redirigido a Mercado Pago para autorizar la conexión de tu cuenta.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Continuar",
                    onPress: () => {
                        mutate(undefined, {
                            onSuccess: (data) => {
                                if (data?.url) {
                                    Linking.openURL(data.url);
                                } else {
                                    Alert.alert("Error", "No se recibió la URL de conexión.");
                                }
                            },
                            onError: () => {
                                Alert.alert(
                                    "Error",
                                    "No se pudo iniciar la conexión con Mercado Pago."
                                );
                            },
                        });
                    },
                },
            ]
        );
    };

    const handleDisconnectMercadoPago = () => {
        Alert.alert(
            "Desconectar Mercado Pago",
            "¿Estás seguro de que deseas desconectar tu cuenta de Mercado Pago?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Desconectar",
                    style: "destructive",
                    onPress: () => {
                        console.log("Desconectando Mercado Pago...");
                    },
                },
            ]
        );
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Header title="Pagos y Cobros" white={true} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>
                        Cargando información de pagos...
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header title="Pagos y Cobros" white={true} />

            <ScrollView style={styles.scrollContainer} keyboardShouldPersistTaps="handled">
                {/* Estado de conexión */}
                <View style={styles.connectionSection}>
                    <Text style={styles.sectionTitle}>Estado de Cuenta</Text>

                    <View
                        style={[
                            styles.connectionStatus,
                            paymentData.connected ? styles.connected : styles.disconnected,
                        ]}
                    >
                        <View style={styles.statusHeader}>
                            <View style={styles.statusIndicator}>
                                <View
                                    style={[
                                        styles.statusDot,
                                        {
                                            backgroundColor: paymentData.connected
                                                ? colors.success
                                                : colors.error,
                                        },
                                    ]}
                                />
                                <Text style={styles.statusText}>
                                    {paymentData.connected ? "Conectado" : "No Conectado"}
                                </Text>
                            </View>
                            <Text style={styles.providerText}>Mercado Pago</Text>
                        </View>

                        <Text style={styles.statusDescription}>
                            {paymentData.connected
                                ? "Tu cuenta de Mercado Pago está conectada y puedes recibir pagos."
                                : "Conecta tu cuenta de Mercado Pago para comenzar a recibir pagos."}
                        </Text>

                        {paymentData.connected ? (
                            <TouchableOpacity
                                style={[styles.button, styles.disconnectButton]}
                                onPress={handleDisconnectMercadoPago}
                            >
                                <Text style={styles.disconnectButtonText}>
                                    Desconectar Cuenta
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={[styles.button, styles.connectButton]}
                                onPress={handleConnectMercadoPago}
                                disabled={isPending}
                            >
                                {isPending ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.connectButtonText}>
                                        Conectar Mercado Pago
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Saldo estimado */}
                {/*    {paymentData.connected && (
                    <View style={styles.balanceSection}>
                        <Text style={styles.sectionTitle}>Saldo Estimado</Text>

                        <View style={styles.balanceCard}>
                            <Text style={styles.balanceLabel}>Disponible para retiro</Text>
                            <Text style={styles.balanceAmount}>
                                ${paymentData.estimatedBalance.toFixed(2)}
                            </Text>
                            <Text style={styles.balanceCurrency}>USD</Text>

                            <View style={styles.balanceDivider} />

                            <View style={styles.balanceDetail}>
                                <Text style={styles.detailLabel}>Pendiente de liberación:</Text>
                                <Text style={styles.detailValue}>
                                    ${paymentData.pendingWithdrawal.toFixed(2)}
                                </Text>
                            </View>

                            <Text style={styles.lastPayment}>
                                Último pago:{" "}
                                {new Date(paymentData.lastPaymentDate).toLocaleDateString(
                                    "es-ES"
                                )}
                            </Text>
                        </View>
                    </View>
                )}
 */}
                {/* Información de pagos */}
                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Cómo Funciona</Text>

                    <View style={styles.infoCard}>
                        {[
                            {
                                num: 1,
                                title: "Conecta tu cuenta",
                                desc: "Vincula tu cuenta de Mercado Pago para recibir pagos directamente.",
                            },
                            {
                                num: 2,
                                title: "Realiza viajes",
                                desc: "Los pasajeros pagan a través de la plataforma de forma segura.",
                            },
                            {
                                num: 3,
                                title: "Recibe tus ganancias",
                                desc: "Tu saldo se actualiza automáticamente después de cada viaje completado.",
                            },
                        ].map((item) => (
                            <View key={item.num} style={styles.infoItem}>
                                <Text style={styles.infoNumber}>{item.num}</Text>
                                <View style={styles.infoContent}>
                                    <Text style={styles.infoTitle}>{item.title}</Text>
                                    <Text style={styles.infoDescription}>{item.desc}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Nota importante */}
                <View style={styles.noteSection}>
                    <Text style={styles.noteText}>
                        💡 <Text style={styles.noteBold}>Importante:</Text> Los pagos se
                        procesan de forma segura a través de Mercado Pago. Tus datos
                        financieros están protegidos.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: colors.muted,
        textAlign: "center",
    },
    connectionSection: {
        margin: 16,
    },
    balanceSection: {
        margin: 16,
    },
    infoSection: {
        margin: 16,
    },
    noteSection: {
        margin: 16,
        marginTop: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 12,
    },
    connectionStatus: {
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    connected: {
        backgroundColor: colors.driverLight,
        borderLeftWidth: 4,
        borderLeftColor: colors.success,
    },
    disconnected: {
        backgroundColor: colors.cardBackground,
        borderLeftWidth: 4,
        borderLeftColor: colors.warning,
    },
    statusHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    statusIndicator: {
        flexDirection: "row",
        alignItems: "center",
    },
    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    statusText: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
    },
    providerText: {
        fontSize: 14,
        color: colors.muted,
        fontWeight: "500",
    },
    statusDescription: {
        fontSize: 14,
        color: colors.muted,
        marginBottom: 16,
        lineHeight: 20,
    },
    button: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        alignItems: "center",
    },
    connectButton: {
        backgroundColor: colors.primary,
    },
    disconnectButton: {
        backgroundColor: colors.error,
    },
    connectButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
    },
    disconnectButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "bold",
    },
    balanceCard: {
        backgroundColor: colors.cardBackground,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
        alignItems: "center",
    },
    balanceLabel: {
        fontSize: 16,
        color: colors.muted,
        marginBottom: 8,
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: "bold",
        color: colors.primary,
        marginBottom: 4,
    },
    balanceCurrency: {
        fontSize: 16,
        color: colors.muted,
        marginBottom: 16,
    },
    balanceDivider: {
        width: "100%",
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 16,
    },
    balanceDetail: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
        marginBottom: 12,
    },
    detailLabel: {
        fontSize: 14,
        color: colors.muted,
    },
    detailValue: {
        fontSize: 14,
        color: colors.text,
        fontWeight: "500",
    },
    lastPayment: {
        fontSize: 12,
        color: colors.muted,
        fontStyle: "italic",
    },
    infoCard: {
        backgroundColor: colors.cardBackground,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    infoItem: {
        flexDirection: "row",
        marginBottom: 20,
    },
    infoNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.primary,
        color: colors.white,
        textAlign: "center",
        fontSize: 14,
        fontWeight: "bold",
        lineHeight: 24,
        marginRight: 12,
    },
    infoContent: {
        flex: 1,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 4,
    },
    infoDescription: {
        fontSize: 14,
        color: colors.muted,
        lineHeight: 20,
    },
    noteText: {
        fontSize: 14,
        color: colors.muted,
        lineHeight: 20,
        textAlign: "center",
        fontStyle: "italic",
    },
    noteBold: {
        fontWeight: "bold",
        color: colors.text,
    },
});
