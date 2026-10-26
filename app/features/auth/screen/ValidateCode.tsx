import { router } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import RecoverPasswordHeader from '../components/RecoverPassword/RecoverPasswordHeader';
import ValidateCodeForm from '../components/RecoverPassword/ValidateCodeForm';

export default function ValidateCodeScreen() {

    return (
        <View style={styles.container}>
            {/* Encabezado */}

            <RecoverPasswordHeader />
            {/* Formulario de recuperación*/}
            <ValidateCodeForm />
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
        backgroundColor: '#fff',
        flex: 1,
        justifyContent: 'center',
    },

    whiteButton: {
        borderWidth: 1,
        borderColor: '#000',
        paddingVertical: 14,
        borderRadius: 10,
    },
    whiteButtonText: {
        color: '#000',
        textAlign: 'center',
        fontWeight: 'bold',
    },
});
