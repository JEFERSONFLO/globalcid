import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useRecoverPassword } from '../../hooks/useRecoverPassword';
import { recoverPassword as recoverPasswordSchema } from '../../types/recoverPassword';
import Toast from 'react-native-toast-message';

export default function RecoverPasswordForm() {
    const [correo, setCorreo] = useState('');


    const { handleRecover, loading } = useRecoverPassword();

    const solicitarCodigo = async () => {
        const validation = recoverPasswordSchema.safeParse({ email: correo });
        if (!validation.success) {
            Toast.show({
                type: 'error',
                text1: 'Correo inválido',
                text2: validation.error.issues[0]?.message ?? 'Revisa el correo',
                position: 'top',
            });
            return;
        }
        await handleRecover(validation.data);
    };


    return (
        <>
            {/* Input correo */}
            <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#999" style={styles.icon} />
                <TextInput
                    style={styles.input}
                    placeholder="ejemplo@gmail.com"
                    keyboardType="email-address"
                    value={correo}
                    onChangeText={setCorreo}
                    autoCapitalize="none"
                    placeholderTextColor="#aaa"
                />
            </View>

            {/* Botón solicitar código */}
            <TouchableOpacity
                style={[styles.blackButton, loading && { opacity: 0.7 }]}
                onPress={solicitarCodigo}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.blackButtonText}>Solicitar código</Text>
                )}
            </TouchableOpacity>
        </>
    )
}

const styles = StyleSheet.create({

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 16,
        backgroundColor: '#fff',
    },
    icon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        height: Platform.OS === 'ios' ? 40 : 48,
        color: '#000',
    },
    blackButton: {
        backgroundColor: colors.primary,
        paddingVertical: 14,
        borderRadius: 10,
        marginBottom: 12,
    },
    blackButtonText: {
        color: colors.white,
        textAlign: 'center',
        fontWeight: 'bold',
    },
})
