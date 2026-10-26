import { router } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import RecoverPasswordHeader from '../components/RecoverPassword/RecoverPasswordHeader';
import ResetPasswordForm from '../components/RecoverPassword/ResetPasswordForm';
import { colors } from '@/theme/colors';

export default function ResetPasswordScreen() {

    return (
        <View style={styles.container}>
            {/* Encabezado */}

            <RecoverPasswordHeader />
            {/* Formulario de recuperación*/}
            <ResetPasswordForm />
            {/* Botón regresar */}
            <TouchableOpacity
                style={styles.whiteButton}
                onPress={() => router.back()}
            >
                <Text style={styles.whiteButtonText}>Regresar</Text>
            </TouchableOpacity>
        </View>
    );
} 
const styles = StyleSheet.create({
    container: {
        padding: 24,
        backgroundColor: colors.white,
        flex: 1,
        justifyContent: 'center',
    },
    whiteButton: {
        borderWidth: 1,
        borderColor: colors.primary,
        paddingVertical: 14,
        borderRadius: 10,
        backgroundColor: colors.white,
    },
    whiteButtonText: {
        color: colors.primary,
        textAlign: 'center',
        fontWeight: 'bold',
    },
});
