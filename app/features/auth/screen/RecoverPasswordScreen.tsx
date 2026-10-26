import { colors } from '@/theme/colors';
import { router } from 'expo-router';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import RecoverPasswordForm from '../components/RecoverPassword/RecoverPasswordForm';
import RecoverPasswordHeader from '../components/RecoverPassword/RecoverPasswordHeader';

export default function RecoverPasswordScreen() {

    return (
        <View style={styles.container}>
            {/* Encabezado */}

            <RecoverPasswordHeader />
            {/* Formulario de recuperación*/}
            <RecoverPasswordForm />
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
        backgroundColor: colors.light,
        flex: 1,
        justifyContent: 'center',
    },

    whiteButton: {
        borderWidth: 1,
        borderColor: colors.primary,
        paddingVertical: 14,
        borderRadius: 10,
    },
    whiteButtonText: {
        color: colors.primary,
        textAlign: 'center',
        fontWeight: 'bold',
    },
});
