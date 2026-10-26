
import { colors } from '@/theme/colors';
import React from 'react';
import {
    StyleSheet,
    Text,
    View
} from 'react-native';
export default function RecoverPasswordHeader() {
    return (
        <View style={styles.header}>
            <View style={styles.logoPlaceholder} />
            <Text style={styles.title}>Recuperar Contraseña</Text>
            <Text style={styles.subtitle}>
                Ingresa tu correo electrónico y luego el código de verificación
            </Text>
        </View>
    )
}
const styles = StyleSheet.create({
    header: {
        alignSelf: 'flex-start',
        marginBottom: 30,
    },
    logoPlaceholder: {
        width: 40,
        height: 40,
        backgroundColor: colors.primary,
        borderRadius: 10,
        marginBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        lineHeight: 30,
        color: colors.dark,
    },
    subtitle: {
        color: colors.dark,
        marginTop: 6,
        maxWidth: 260,
    },
});