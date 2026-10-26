import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TwoFactorAuthScreen() {
    const [isEnabled, setIsEnabled] = useState(false);
    const [verificationMethod, setVerificationMethod] = useState('authenticator'); // 'authenticator' o 'email'
    const [verificationCode, setVerificationCode] = useState('');
    const [isVerified, setIsVerified] = useState(false);
    const [step, setStep] = useState(1); // 1: Configuración, 2: Verificación
    const [secretKey, setSecretKey] = useState('JBSWY3DPEHPK3PXP');
    const [modalVisible, setModalVisible] = useState(false);
    const [countdown, setCountdown] = useState(30);
    const [email, setEmail] = useState('usuario@ejemplo.com');
    const [emailCodeSent, setEmailCodeSent] = useState(false);
    const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (isEnabled && step === 2) {
            countdownRef.current = setInterval(() => {
                setCountdown(prev => (prev > 0 ? prev - 1 : 30));
            }, 1000);
        }

        return () => {
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        };
    }, [isEnabled, step]);

    const toggleSwitch = () => {
        if (isEnabled && isVerified) {
            Alert.alert(
                'Desactivar verificación en dos pasos',
                '¿Estás seguro que deseas desactivar esta medida de seguridad?',
                [
                    {
                        text: 'Cancelar',
                        style: 'cancel',
                    },
                    {
                        text: 'Desactivar',
                        onPress: () => {
                            setIsEnabled(false);
                            setIsVerified(false);
                            setStep(1);
                            setCountdown(30);
                            setEmailCodeSent(false);
                        },
                        style: 'destructive',
                    },
                ]
            );
        } else {
            setIsEnabled(previousState => !previousState);
        }
    };

    const handleSetupAuthenticator = () => {
        setStep(2);
        setModalVisible(true);
    };

    const handleSetupEmail = () => {
        setStep(2);
        setModalVisible(true);
        // Simular envío de código por email
        setTimeout(() => {
            setEmailCodeSent(true);
        }, 1500);
    };

    const copyToClipboard = async () => {
        await Clipboard.setStringAsync(secretKey);
        Alert.alert('Copiado', 'La clave secreta ha sido copiada al portapapeles');
    };

    const resendEmailCode = () => {
        setCountdown(30);
        setEmailCodeSent(false);
        // Simular reenvío de código
        setTimeout(() => {
            setEmailCodeSent(true);
            Alert.alert('Código reenviado', 'Hemos enviado un nuevo código a tu dirección de email');
        }, 1500);
    };

    const handleVerifyCode = () => {
        if (!verificationCode) {
            Alert.alert('Error', 'Por favor ingresa el código de verificación');
            return;
        }
        
        // Simular verificación (en una app real validarías el código)
        if (verificationCode.length === 6 && /^\d+$/.test(verificationCode)) {
            setIsVerified(true);
            Alert.alert('Verificación exitosa', 'La verificación en dos pasos ha sido activada correctamente');
            setStep(1);
            setModalVisible(false);
            setVerificationCode('');
        } else {
            Alert.alert('Error', 'El código de verificación debe ser de 6 dígitos');
        }
    };

    const renderQRCodePlaceholder = () => (
        <View style={styles.qrCodePlaceholder}>
            <Ionicons name="qr-code" size={120} color="#000" />
            <Text style={styles.qrCodeText}>Escanea este código QR con tu aplicación de autenticación</Text>
        </View>
    );

    const renderEmailVerification = () => (
        <View style={styles.emailContainer}>
            <Ionicons name="mail" size={80} color="#000" style={styles.emailIcon} />
            <Text style={styles.instructions}>
                Hemos enviado un código de verificación a:
            </Text>
            <Text style={styles.emailText}>{email}</Text>
            <Text style={[styles.instructions, { marginBottom: 20 }]}>
                Ingresa el código de 6 dígitos que recibiste en tu correo electrónico.
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Verificación en Dos Pasos</Text>
                        <Text style={styles.headerSubtitle}>
                            Añade una capa adicional de seguridad a tu cuenta
                        </Text>
                    </View>

                    <View style={styles.toggleContainer}>
                        <Text style={styles.toggleText}>
                            {isEnabled ? 'Activada' : 'Desactivada'}
                        </Text>
                        <Switch
                            trackColor={{ false: '#767577', true: '#000' }}
                            thumbColor={isEnabled ? '#fff' : '#f4f3f4'}
                            ios_backgroundColor="#3e3e3e"
                            onValueChange={toggleSwitch}
                            value={isEnabled}
                        />
                    </View>

                    {isEnabled && (
                        <View style={styles.configContainer}>
                            {step === 1 && !isVerified && (
                                <>
                                    <Text style={styles.sectionTitle}>Método de Verificación</Text>

                                    <TouchableOpacity
                                        style={[
                                            styles.methodButton,
                                            verificationMethod === 'authenticator' && styles.methodButtonActive
                                        ]}
                                        onPress={() => setVerificationMethod('authenticator')}
                                    >
                                        <Ionicons
                                            name="phone-portrait"
                                            size={24}
                                            color={verificationMethod === 'authenticator' ? '#000' : '#666'}
                                        />
                                        <Text style={[
                                            styles.methodText,
                                            verificationMethod === 'authenticator' && styles.methodTextActive
                                        ]}>
                                            App Autenticadora (TOTP)
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[
                                            styles.methodButton,
                                            verificationMethod === 'email' && styles.methodButtonActive,
                                            { marginTop: 12 }
                                        ]}
                                        onPress={() => setVerificationMethod('email')}
                                    >
                                        <Ionicons
                                            name="mail"
                                            size={24}
                                            color={verificationMethod === 'email' ? '#000' : '#666'}
                                        />
                                        <Text style={[
                                            styles.methodText,
                                            verificationMethod === 'email' && styles.methodTextActive
                                        ]}>
                                            Correo electrónico
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.primaryButton}
                                        onPress={verificationMethod === 'authenticator' ? handleSetupAuthenticator : handleSetupEmail}
                                    >
                                        <Text style={styles.primaryButtonText}>
                                            {verificationMethod === 'authenticator' ? 'Configurar Autenticador' : 'Configurar Email'}
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}

                            {step === 2 && verificationMethod === 'authenticator' && (
                                <Modal
                                    animationType="slide"
                                    transparent={true}
                                    visible={modalVisible}
                                    onRequestClose={() => setModalVisible(false)}
                                >
                                    <View style={styles.modalContainer}>
                                        <View style={styles.modalContent}>
                                            <Text style={styles.modalTitle}>Configurar Autenticador</Text>

                                            {renderQRCodePlaceholder()}

                                            <Text style={styles.instructions}>
                                                O ingresa manualmente esta clave en tu aplicación:
                                            </Text>

                                            <TouchableOpacity
                                                style={styles.secretKeyContainer}
                                                onPress={copyToClipboard}
                                            >
                                                <Text style={styles.secretKeyText}>{secretKey}</Text>
                                                <Ionicons name="copy" size={20} color="#666" />
                                            </TouchableOpacity>

                                            <Text style={styles.label}>Código de verificación</Text>
                                            <View style={styles.inputContainer}>
                                                <TextInput
                                                    style={styles.input}
                                                    keyboardType="number-pad"
                                                    maxLength={6}
                                                    value={verificationCode}
                                                    onChangeText={setVerificationCode}
                                                    placeholder="Código de 6 dígitos"
                                                    placeholderTextColor="#999"
                                                />
                                                <View style={styles.countdown}>
                                                    <Text style={styles.countdownText}>{countdown}s</Text>
                                                </View>
                                            </View>

                                            <View style={styles.modalButtons}>
                                                <TouchableOpacity
                                                    style={styles.secondaryButton}
                                                    onPress={() => {
                                                        setModalVisible(false);
                                                        setVerificationCode('');
                                                    }}
                                                >
                                                    <Text style={styles.secondaryButtonText}>Cancelar</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={styles.primaryButton}
                                                    onPress={handleVerifyCode}
                                                >
                                                    <Text style={styles.primaryButtonText}>Verificar</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </Modal>
                            )}

                            {step === 2 && verificationMethod === 'email' && (
                                <Modal
                                    animationType="slide"
                                    transparent={true}
                                    visible={modalVisible}
                                    onRequestClose={() => {
                                        setModalVisible(false);
                                        setVerificationCode('');
                                        setEmailCodeSent(false);
                                    }}
                                >
                                    <View style={styles.modalContainer}>
                                        <View style={styles.modalContent}>
                                            <Text style={styles.modalTitle}>Verificación por Email</Text>

                                            {renderEmailVerification()}

                                            <Text style={styles.label}>Código de verificación</Text>
                                            <View style={styles.inputContainer}>
                                                <TextInput
                                                    style={styles.input}
                                                    keyboardType="number-pad"
                                                    maxLength={6}
                                                    value={verificationCode}
                                                    onChangeText={setVerificationCode}
                                                    placeholder="Código de 6 dígitos"
                                                    placeholderTextColor="#999"
                                                    editable={emailCodeSent}
                                                />
                                                {emailCodeSent ? (
                                                    <View style={styles.countdown}>
                                                        <Text style={styles.countdownText}>{countdown}s</Text>
                                                    </View>
                                                ) : (
                                                    <View style={styles.countdown}>
                                                        <Text style={styles.countdownText}>Enviando...</Text>
                                                    </View>
                                                )}
                                            </View>

                                            <TouchableOpacity
                                                style={styles.resendButton}
                                                onPress={resendEmailCode}
                                                disabled={countdown > 0}
                                            >
                                                <Text style={[
                                                    styles.resendButtonText,
                                                    countdown > 0 && styles.resendButtonDisabled
                                                ]}>
                                                    Reenviar código {countdown > 0 && `(${countdown}s)`}
                                                </Text>
                                            </TouchableOpacity>

                                            <View style={styles.modalButtons}>
                                                <TouchableOpacity
                                                    style={styles.secondaryButton}
                                                    onPress={() => {
                                                        setModalVisible(false);
                                                        setVerificationCode('');
                                                        setEmailCodeSent(false);
                                                    }}
                                                >
                                                    <Text style={styles.secondaryButtonText}>Cancelar</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={[
                                                        styles.primaryButton,
                                                        !emailCodeSent && styles.primaryButtonDisabled
                                                    ]}
                                                    onPress={handleVerifyCode}
                                                    disabled={!emailCodeSent}
                                                >
                                                    <Text style={styles.primaryButtonText}>Verificar</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </Modal>
                            )}

                            {isVerified && (
                                <>
                                    <View style={styles.verifiedContainer}>
                                        <Ionicons name="checkmark-circle" size={48} color="#4CAF50" />
                                        <Text style={styles.verifiedText}>Verificación activada</Text>
                                        <Text style={styles.verifiedSubtext}>
                                            La verificación en dos pasos está activa usando {verificationMethod === 'authenticator' ? 'App Autenticadora' : 'Correo electrónico'}
                                        </Text>
                                    </View>

                                    <View style={styles.backupCodesContainer}>
                                        <Text style={styles.sectionTitle}>Códigos de respaldo</Text>
                                        <Text style={styles.backupCodesText}>
                                            Guarda estos códigos en un lugar seguro. Podrás usarlos si no tienes acceso a tu método de verificación.
                                        </Text>

                                        <View style={styles.codesGrid}>
                                            {['3F5G7H9J', 'K2M4N6P8', 'Q1W3E5R7', 'T9Y7U5I3'].map((code, index) => (
                                                <View key={index} style={styles.codeBox}>
                                                    <Text style={styles.codeText}>{code}</Text>
                                                </View>
                                            ))}
                                        </View>

                                        <TouchableOpacity style={styles.secondaryButton}>
                                            <Text style={styles.secondaryButtonText}>Generar nuevos códigos</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}
                        </View>
                    )}

                    {!isEnabled && (
                        <View style={styles.disabledInfo}>
                            <Ionicons name="shield" size={40} color="#666" />
                            <Text style={styles.disabledText}>La verificación en dos pasos está desactivada</Text>
                            <Text style={styles.disabledSubtext}>
                                Actívala para proteger mejor tu cuenta. Cada vez que inicies sesión, necesitarás ingresar un código de seguridad adicional.
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    container: {
        flex: 1,
    },
    scrollContainer: {
        paddingBottom: 40,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 16,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#000',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#666',
    },
    toggleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        backgroundColor: '#fff',
        marginVertical: 16,
    },
    toggleText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    configContainer: {
        paddingHorizontal: 24,
        marginTop: 16,
    },
    disabledInfo: {
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingTop: 40,
    },
    disabledText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
        textAlign: 'center',
        marginTop: 16,
    },
    disabledSubtext: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 22,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
        marginBottom: 16,
    },
    methodButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        padding: 16,
    },
    methodButtonActive: {
        borderColor: '#000',
        backgroundColor: '#f5f5f5',
    },
    methodText: {
        fontSize: 16,
        color: '#666',
        marginLeft: 12,
    },
    methodTextActive: {
        color: '#000',
        fontWeight: '600',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 8,
    },
    instructions: {
        fontSize: 14,
        color: '#666',
        marginBottom: 16,
        lineHeight: 22,
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    input: {
        flex: 1,
        height: 56,
        fontSize: 16,
        color: '#000',
    },
    inputIcon: {
        marginLeft: 8,
    },
    countdown: {
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    countdownText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
    },
    primaryButton: {
        backgroundColor: '#000',
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 8,
    },
    primaryButtonDisabled: {
        backgroundColor: '#999',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    secondaryButton: {
        padding: 16,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#000',
        fontSize: 14,
        fontWeight: '600',
    },
    verifiedContainer: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    verifiedText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#000',
        marginTop: 16,
    },
    verifiedSubtext: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: 8,
        paddingHorizontal: 40,
    },
    backupCodesContainer: {
        marginTop: 32,
    },
    backupCodesText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 16,
        lineHeight: 22,
    },
    codesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    codeBox: {
        width: '48%',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
    },
    codeText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        width: '90%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#000',
        marginBottom: 16,
        textAlign: 'center',
    },
    qrCodePlaceholder: {
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#eee',
        marginBottom: 20,
    },
    qrCodeText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: 16,
    },
    emailContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    emailIcon: {
        marginBottom: 20,
    },
    emailText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginVertical: 16,
    },
    secretKeyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        padding: 12,
        marginBottom: 20,
    },
    secretKeyText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginRight: 8,
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 16,
    },
    resendButton: {
        alignItems: 'center',
        marginBottom: 16,
    },
    resendButtonText: {
        color: '#000',
        fontSize: 14,
        fontWeight: '600',
    },
    resendButtonDisabled: {
        color: '#999',
    },
});