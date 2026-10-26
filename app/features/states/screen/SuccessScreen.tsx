// src/screens/SuccessScreen.tsx
import { useWallet } from "@/context/WalletContext";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect } from "react";
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

const SuccessScreen = () => {

    const { refetch } = useWallet();

    useEffect(() => {
        refetch(); // refresca datos de wallet al entrar a la pantalla
    }, []);

    const handleContinueShopping = () => {
        router.push('/paymentmethodsScreen')
    };

    const handleGoHome = () => {
        router.push('/(tabs)')
    };

    return (
        <>
            <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <Ionicons
                            name="checkmark-circle"
                            size={80}
                            color={colors.success}
                        />
                    </View>
                    <Text style={styles.title}>¡Compra Exitosa!</Text>
                    <Text style={styles.subtitle}>
                        Tu compra de créditos ha sido procesada correctamente
                    </Text>
                </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.buttonsContainer}>
                <TouchableOpacity
                    style={[styles.button, styles.secondaryButton]}
                    onPress={handleContinueShopping}
                >
                    <Text style={styles.secondaryButtonText}>Seguir Comprando</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.primaryButton]}
                    onPress={handleGoHome}
                >
                    <Text style={styles.primaryButtonText}>Ir al Inicio</Text>
                </TouchableOpacity>
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 16,
        justifyContent: "center",
    },
    header: {
        alignItems: "center",
        paddingVertical: 32,
        paddingHorizontal: 16,
    },
    iconContainer: {
        marginBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: colors.primary,
        textAlign: "center",
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: colors.muted,
        textAlign: "center",
        lineHeight: 22,
    },
    buttonsContainer: {
        padding: 16,
        backgroundColor: colors.cardBackground,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    button: {
        borderRadius: 8,
        paddingVertical: 14,
        paddingHorizontal: 20,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    primaryButton: {
        backgroundColor: colors.primary,
    },
    secondaryButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    primaryButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: "600",
    },
    secondaryButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: "600",
    },
});

export default SuccessScreen;
