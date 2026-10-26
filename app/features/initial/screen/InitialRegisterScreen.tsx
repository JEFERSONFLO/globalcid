import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { height } = Dimensions.get("window");

export default function InitialRegisterScreen() {
    return (
        <>
            <StatusBar backgroundColor={colors.white} barStyle="dark-content" />
            <View style={styles.wrapper}>
                {/* Encabezado con título y descripción */}
                <View style={styles.header}>
                    <Text style={styles.title}>Crear Cuenta</Text>
                    <Text style={styles.subtitle}>
                        Selecciona el tipo de cuenta que deseas crear
                    </Text>
                </View>

                {/* Botones de registro */}
                <View style={styles.buttonsContainer}>
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => {
                            router.push("/regiter");
                        }}
                    >
                        <View style={styles.iconContainer}>
                            <MaterialIcons name="person" size={28} color={colors.white} />
                        </View>
                        <Text style={styles.buttonText}>Cliente</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => {
                            router.push("/register/driver/registerDriver"); // 👉 pantalla para conductor
                        }}
                    >
                        <View style={styles.iconContainer}>
                            <MaterialIcons name="drive-eta" size={28} color={colors.white} />
                        </View>
                        <Text style={styles.buttonText}>Conductor</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
        backgroundColor: colors.white,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },
    header: {
        position: "absolute",
        top: height * 0.15,
        alignItems: "center",
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: colors.dark,
        marginBottom: 12,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 16,
        color: colors.gray,
        textAlign: "center",
        lineHeight: 22,
    },
    buttonsContainer: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 20,
    },
    button: {
        flex: 1,
        minWidth: 150,
        maxWidth: 180,
        paddingVertical: 28,
        borderRadius: 20,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.dark,
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.9,
    },
    buttonText: {
        fontSize: 15,
        fontWeight: "600",
        color: colors.white,
        textAlign: "center",
        paddingHorizontal: 8,
    },
});
