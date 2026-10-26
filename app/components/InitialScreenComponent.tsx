import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { height, width } = Dimensions.get("window");

type ButtonItem = {
    label: string;
    iconName: keyof typeof MaterialIcons.glyphMap;
    iconColor?: string;
    backgroundColor?: string;
    onPress: () => void;
};

type InitialScreenProps = {
    title: string;
    subtitle: string;
    homeVisible?: boolean;
    homeAction?: () => void;
    backVisible?: boolean;
    backAction?: () => void;
    buttons: ButtonItem[];
    maxColumns?: number;
};

export default function InitialScreenComponent({
    title,
    subtitle,
    homeVisible = true,
    homeAction,
    backVisible = false,
    backAction,
    buttons,
}: InitialScreenProps) {

    // Función para manejar el back
    const handleBack = () => {
        if (backAction) {
            backAction();
        } else {
            router.back();
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={colors.white} barStyle="dark-content" />

            {/* Botón back - izquierda */}
            {backVisible && (
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={handleBack}
                >
                    <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
                </TouchableOpacity>
            )}

            {/* Botón home - derecha */}
            {homeVisible && (
                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={homeAction ?? (() => router.push("/(tabs)"))}
                >
                    <MaterialIcons name="home" size={24} color={colors.primary} />
                </TouchableOpacity>
            )}

            {/* ScrollView con animaciones deshabilitadas */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                bounces={false}
                overScrollMode="never"
                decelerationRate="fast"
                scrollEventThrottle={16}
            >
                {/* Contenido principal */}
                <View style={styles.content}>
                    {/* Logo o título */}
                    <View style={[
                        styles.header,
                        { marginTop: backVisible || homeVisible ? 60 : 0 }
                    ]}>
                        <Text style={styles.title}>{title}</Text>
                        <Text style={styles.subtitle}>{subtitle}</Text>
                    </View>

                    {/* Botones con iconos */}
                    <View style={[
                        styles.buttonsContainer,
                        {
                            maxWidth: width * 0.9,
                            justifyContent: buttons.length <= 2 ? 'center' : 'space-between'
                        }
                    ]}>
                        {buttons.map((btn, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={[
                                    styles.button,
                                    {
                                        backgroundColor: btn.backgroundColor ?? colors.primary,
                                        width: buttons.length === 1 ? '80%' : 'auto',
                                        flex: buttons.length > 2 ? 1 : 0,
                                        maxWidth: buttons.length <= 2 ? 180 : undefined,
                                        marginHorizontal: buttons.length > 2 ? 4 : 0,
                                    }
                                ]}
                                onPress={btn.onPress}
                            >
                                <View style={styles.iconContainer}>
                                    <MaterialIcons
                                        name={btn.iconName}
                                        size={28}
                                        color={btn.iconColor ?? colors.white}
                                    />
                                </View>
                                <Text style={styles.buttonText}>{btn.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 40,
    },
    header: {
        alignItems: "center",
        marginBottom: height * 0.06,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 35,
        fontWeight: "800",
        color: colors.primary,
        marginBottom: 8,
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: colors.dark,
        opacity: 0.8,
        textAlign: 'center',
        lineHeight: 22,
    },
    buttonsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 16,
        marginTop: height * 0.04,
        width: '100%',
    },
    button: {
        minWidth: 140,
        minHeight: 140,
        paddingVertical: 24,
        paddingHorizontal: 12,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
        marginBottom: 16,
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
        fontSize: 14,
        fontWeight: "600",
        color: colors.white,
        textAlign: "center",
        paddingHorizontal: 4,
    },
    homeButton: {
        position: "absolute",
        top: 50,
        right: 24,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.light,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        zIndex: 100,
    },
    backButton: {
        position: "absolute",
        top: 50,
        left: 24,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.light,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        zIndex: 100,
    },
});