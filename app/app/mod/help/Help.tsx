// src/features/Driver/screens/HelpScreen.tsx
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";

const helpTopics = [
    {
        icon: "car",
        title: "Iniciar viaje",
        description:
            "Para iniciar un viaje, selecciona el viaje pendiente y presiona 'Iniciar'. Asegúrate de que tu ubicación esté activada.",
    },
    {
        icon: "people",
        title: "Ver pasajeros",
        description:
            "En la sección de detalles del viaje, puedes ver todos los pasajeros, su ubicación y su estado de reserva.",
    },
    {
        icon: "cash",
        title: "Cobro y pagos",
        description:
            "Recuerda confirmar el pago de los pasajeros antes de finalizar el viaje. La app registra automáticamente los cobros.",
    },
    {
        icon: "notifications",
        title: "Notificaciones",
        description:
            "Recibirás alertas sobre nuevas reservas, cambios en los viajes y mensajes importantes de los pasajeros.",
    },
    {
        icon: "help-circle",
        title: "Soporte",
        description:
            "Si tienes problemas, contacta al soporte desde la sección 'Ayuda' en el menú principal.",
    },
];

const HelpScreen = () => {
    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>Ayuda - Conductor</Text>
            {helpTopics.map((topic, index) => (
                <View key={index} style={styles.card}>
                    <Ionicons name={topic.icon as any} size={28} color={colors.primary} style={styles.icon} />
                    <View style={styles.textContainer}>
                        <Text style={styles.title}>{topic.title}</Text>
                        <Text style={styles.description}>{topic.description}</Text>
                    </View>
                </View>
            ))}
        </ScrollView>
    );
};

export default HelpScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 16,
    },
    header: {
        fontSize: 24,
        fontWeight: "bold",
        color: colors.primary,
        marginBottom: 20,
    },
    card: {
        flexDirection: "row",
        backgroundColor: colors.cardBackground,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: colors.gray,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    icon: {
        marginRight: 12,
        alignSelf: "center",
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 4,
    },
    description: {
        fontSize: 14,
        color: colors.muted,
    },
});
