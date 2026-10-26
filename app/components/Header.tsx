import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

type HeaderProps = {
    title: string;
    subtitle?: string;
    showBackButton?: boolean;
    onBackPress?: () => void;
    white?: boolean;
};

export default function Header({
    title,
    subtitle,
    showBackButton = true,
    onBackPress,
    white = false
}: HeaderProps) {
    return (
        <View style={[styles.header, white && { backgroundColor: colors.white }]}>
            <View style={styles.headerContent}>
                {showBackButton && (
                    <TouchableOpacity
                        onPress={onBackPress ?? (() => router.back())}
                        style={styles.backButton}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.backButtonCircle,
                                white && { backgroundColor: colors.light }
                            ]}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={22}
                                color={white ? colors.dark : "#fff"}
                                style={styles.backIcon}
                            />
                        </View>
                    </TouchableOpacity>
                )}
                <View style={styles.titleContainer}>
                    <Text
                        style={[
                            styles.headerTitle,
                            white && { color: colors.dark }
                        ]}
                    >
                        {title}
                    </Text>
                    {subtitle && (
                        <Text
                            style={[
                                styles.headerSubtitle,
                                white && { color: colors.dark }
                            ]}
                        >
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 20,
        display: 'flex',
        justifyContent: 'center',
        alignContent: 'center',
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
        fontSize: 19,
        fontWeight: '800',
        marginBottom: 4,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    headerSubtitle: {
        color: colors.light,
        fontSize: 14,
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
        backgroundColor: colors.dark,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        marginLeft: -2,
    },
});
