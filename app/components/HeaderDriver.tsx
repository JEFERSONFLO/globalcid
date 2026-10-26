import { colors } from "@/theme/colors";
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
    Animated,
    Easing,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
type HeaderDriverProps = {
    title: string;
    subtitle?: string;
    showBackButton?: boolean;
    onBackPress: () => void;
    count?: number;
    singularLabel?: string;
    pluralLabel?: string;
};

export default function HeaderDriver({
    title,
    subtitle,
    showBackButton = true,
    onBackPress,
    count,
    singularLabel = 'conductor',
    pluralLabel = 'conductores',
}: HeaderDriverProps) {
    const label =
        count !== undefined
            ? `${count} ${count === 1 ? singularLabel : pluralLabel} encontrado${count !== 1 ? 's' : ''}`
            : subtitle;

    const scaleValue = new Animated.Value(1);
    const handlePressIn = () => {
        Animated.timing(scaleValue, {
            toValue: 0.9,
            duration: 100,
            easing: Easing.ease,
            useNativeDriver: true
        }).start();
    };
    const handlePressOut = () => {
        Animated.timing(scaleValue, {
            toValue: 1,
            duration: 100,
            easing: Easing.ease,
            useNativeDriver: true
        }).start(() => onBackPress());
    };

    return (
        <View style={styles.header}>
            <View style={styles.headerContent}>
                {showBackButton && (
                    <TouchableOpacity
                        onPressIn={handlePressIn}
                        onPressOut={handlePressOut}
                        style={styles.backButton}
                        activeOpacity={0.7}
                    >
                        <View style={styles.backButtonCircle}>
                            <Ionicons
                                name="arrow-back"
                                size={22}
                                color="#fff"
                                style={styles.backIcon}
                            />
                        </View>
                    </TouchableOpacity>
                )}
                <View style={styles.titleContainer}>
                    <Text style={styles.headerTitle}>{title}</Text>
                    {label && <Text style={styles.headerSubtitle}>{label}</Text>}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: colors.primary, // morado corporativo
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    titleContainer: {
        flex: 1,
        marginLeft: 12,
    },
    headerTitle: {
        color: colors.white,
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 8,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    headerSubtitle: {
        color: colors.light, // gris claro corporativo
        fontSize: 15,
        fontWeight: '500',
        opacity: 0.9,
    },
    backButton: {
        marginRight: 8,
    },
    backButtonCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.dark, // Morado oscuro
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        marginLeft: -2,
    },
});