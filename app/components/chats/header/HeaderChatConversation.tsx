import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Animated, Easing, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface HeaderChatConversationProps {
    avatarUri: string;
    contactName: string;
      isonline: string;
    onCallPress: () => void;
    onBackPress: () => void;
}

const HeaderChatConversation: React.FC<HeaderChatConversationProps> = ({
    avatarUri,
    contactName,
    isonline,
    onCallPress,
    onBackPress,
}) => {
    // Animación para el botón de regresar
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
            {/* Botón de regresar mejorado */}
            <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    activeOpacity={0.7}
                >

                    <Ionicons
                        name="arrow-back"
                        size={25}
                        color={colors.primary}
                        style={styles.backIcon}
                    />

                </TouchableOpacity>
            </Animated.View>

            {/* Info del contacto */}
            <View style={styles.headerInfo}>
                <Image
                    source={{ uri: avatarUri }}
                    style={styles.avatar}
                />
                <View>
                    <Text style={styles.contactName}>{contactName}</Text>
                    <Text style={styles.status}>{isonline}</Text>
                </View>
            </View>

            {/* Botón de llamada */}
            <TouchableOpacity
                style={styles.callButton}
                onPress={onCallPress}
                activeOpacity={0.7}
            >
                <View style={styles.callButtonContainer}>

                    <Image
                        source={{ uri: 'https://cdn-icons-png.flaticon.com/512/126/126341.png' }}
                        style={styles.callIcon}
                    />
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        elevation: 2, // Sombra en Android
        shadowColor: colors.black, // Sombra en iOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    backButton: {
        marginRight: 8,
    },
    backButtonContainer: {
        width: 60,
        height: 60,
        borderRadius: 20,
        backgroundColor: colors.light,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    backIcon: {
        width: 20,
        height: 20,
        tintColor: colors.primary,
    },
    headerInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        marginLeft: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    contactName: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
    },
    status: {
        fontSize: 12,
        color: colors.muted,
    },
    callButton: {
        // Mantener el estilo similar al botón de regresar
    },
    callButtonContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.light,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    callIcon: {
        width: 20,
        height: 20,
        tintColor: colors.primary,
    },
});

export default HeaderChatConversation;