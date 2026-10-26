import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useRegister } from '../../hooks/useRegister';
import {
    register as registerSchema,
    RegisterDto,
} from '../../types/register.dto';

function ValidationIcon({ valid }: { valid: boolean }) {
    return (
        <Ionicons
            name={valid ? "checkmark-circle" : "close-circle"}
            size={18}
            color={valid ? colors.success : colors.error}
            style={{ marginRight: 6 }}
        />
    );
}

export default function RegisterForm() {
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [telefono, setTelefono] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordTouched, setPasswordTouched] = useState(false);
    const [isFocused, setIsFocused] = useState({
        nombre: false,
        apellido: false,
        telefono: false,
        correo: false,
        password: false,
        confirmPassword: false
    });

    const { register, loading } = useRegister();

    const validations = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    const handleRegister = async () => {
        const dto: RegisterDto = {
            first_name: nombre,
            last_name: apellido,
            email: correo,
            password,
            confirmPassword,
            phone: telefono,
        };

        const validation = registerSchema.safeParse(dto);

        if (!validation.success) {
            Toast.show({
                type: 'error',
                text1: 'Revisa tus datos',
                text2: validation.error.issues[0]?.message ?? 'Datos inválidos',
                position: 'top',
            });
            return;
        }

        await register(validation.data);
    };

    const handleFocus = (field: string) => setIsFocused(prev => ({ ...prev, [field]: true }));
    const handleBlur = (field: string) => setIsFocused(prev => ({ ...prev, [field]: false }));

    return (
        <>
            {/* Inputs */}
            <View style={[
                styles.inputContainer,
                isFocused.nombre && styles.inputContainerFocused
            ]}>
                <Ionicons
                    name="person-outline"
                    size={22}
                    color={isFocused.nombre ? colors.primary : colors.mediumGray}
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Julio"
                    value={nombre}
                    onChangeText={setNombre}
                    placeholderTextColor={colors.mediumGray}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => handleFocus('nombre')}
                    onBlur={() => handleBlur('nombre')}
                />
            </View>

            <View style={[
                styles.inputContainer,
                isFocused.apellido && styles.inputContainerFocused
            ]}>
                <Ionicons
                    name="person-outline"
                    size={22}
                    color={isFocused.apellido ? colors.primary : colors.mediumGray}
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Pérez"
                    value={apellido}
                    onChangeText={setApellido}
                    placeholderTextColor={colors.mediumGray}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => handleFocus('apellido')}
                    onBlur={() => handleBlur('apellido')}
                />
            </View>

            <View style={[
                styles.inputContainer,
                isFocused.telefono && styles.inputContainerFocused
            ]}>
                <Ionicons
                    name="call-outline"
                    size={22}
                    color={isFocused.telefono ? colors.primary : colors.mediumGray}
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="987654321"
                    keyboardType="phone-pad"
                    value={telefono}
                    maxLength={9}
                    onChangeText={setTelefono}
                    textContentType='telephoneNumber'
                    placeholderTextColor={colors.mediumGray}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => handleFocus('telefono')}
                    onBlur={() => handleBlur('telefono')}
                />
            </View>

            <View style={[
                styles.inputContainer,
                isFocused.correo && styles.inputContainerFocused
            ]}>
                <Ionicons
                    name="mail-outline"
                    size={22}
                    color={isFocused.correo ? colors.primary : colors.mediumGray}
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="ejemplo@gmail.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={correo}
                    onChangeText={setCorreo}
                    placeholderTextColor={colors.mediumGray}
                    autoCorrect={false}
                    onFocus={() => handleFocus('correo')}
                    onBlur={() => handleBlur('correo')}
                />
            </View>

            <View style={[
                styles.inputContainer,
                isFocused.password && styles.inputContainerFocused
            ]}>
                <Ionicons
                    name="lock-closed-outline"
                    size={22}
                    color={isFocused.password ? colors.primary : colors.mediumGray}
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Ingrese su contraseña"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={text => {
                        setPassword(text);
                        if (!passwordTouched) setPasswordTouched(true);
                    }}
                    placeholderTextColor={colors.mediumGray}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => handleFocus('password')}
                    onBlur={() => handleBlur('password')}
                />
                <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                >
                    <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={22}
                        color={colors.mediumGray}
                    />
                </TouchableOpacity>
            </View>



            <View style={[
                styles.inputContainer,
                isFocused.confirmPassword && styles.inputContainerFocused
            ]}>
                <Ionicons
                    name="lock-closed-outline"
                    size={22}
                    color={isFocused.confirmPassword ? colors.primary : colors.mediumGray}
                    style={styles.icon}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Confirmar contraseña"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false} placeholderTextColor={colors.mediumGray}
                    onFocus={() => handleFocus('confirmPassword')}
                    onBlur={() => handleBlur('confirmPassword')}
                />
                <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeIcon}
                >
                    <Ionicons
                        name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={22}
                        color={colors.mediumGray}
                    />
                </TouchableOpacity>
            </View>
            {passwordTouched && (
                <>
                    <Text style={styles.passwordInfo}>La contraseña debe cumplir con:</Text>

                    <View style={styles.validationItem}>
                        <ValidationIcon valid={validations.length} />
                        <Text style={[styles.validationText, { color: validations.length ? colors.success : colors.error }]}>
                            Al menos 8 caracteres
                        </Text>
                    </View>
                    <View style={styles.validationItem}>
                        <ValidationIcon valid={validations.uppercase} />
                        <Text style={[styles.validationText, { color: validations.uppercase ? colors.success : colors.error }]}>
                            Una letra mayúscula
                        </Text>
                    </View>
                    <View style={styles.validationItem}>
                        <ValidationIcon valid={validations.lowercase} />
                        <Text style={[styles.validationText, { color: validations.lowercase ? colors.success : colors.error }]}>
                            Una letra minúscula
                        </Text>
                    </View>
                    <View style={styles.validationItem}>
                        <ValidationIcon valid={validations.number} />
                        <Text style={[styles.validationText, { color: validations.number ? colors.success : colors.error }]}>
                            Un número
                        </Text>
                    </View>
                    <View style={styles.validationItem}>
                        <ValidationIcon valid={validations.specialChar} />
                        <Text style={[styles.validationText, { color: validations.specialChar ? colors.success : colors.error }]}>
                            Al menos un carácter especial (ej: ! @ # $ % ^ & * )
                        </Text>
                    </View>
                </>
            )}

            <View style={styles.exampleContainer}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.warning} style={{ marginRight: 6 }} />
                <Text style={styles.passwordExample}>Ejemplo: Contraseña1@</Text>
            </View>
            {/* Botón Registrar */}
            <TouchableOpacity
                style={[
                    styles.registerButton,
                    loading && styles.registerButtonDisabled
                ]}
                onPress={handleRegister}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color={colors.white} size="small" />
                ) : (
                    <Text style={styles.registerButtonText}>Registrar</Text>
                )}
            </TouchableOpacity>
        </>
    )
}

const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: colors.border,
        borderWidth: 1.5,
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
        backgroundColor: colors.light,
        height: 56,
    },
    inputContainerFocused: {
        borderColor: colors.primary,
        backgroundColor: colors.white,
    },
    icon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: "100%",
        color: colors.text,
        fontSize: 16,
        fontWeight: "500",
    },
    eyeIcon: {
        padding: 4,
    },
    registerButton: {
        backgroundColor: colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        marginTop: 12,
        marginBottom: 8,
    },
    registerButtonDisabled: {
        opacity: 0.7,
    },
    registerButtonText: {
        color: colors.white,
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 16,
    },
    passwordInfo: {
        marginBottom: 12,
        color: colors.dark,
        fontSize: 14,
        fontWeight: 'bold',
    },
    validationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    validationText: {
        fontSize: 14,
    },
    exampleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingLeft: 4,
    },
    passwordExample: {
        color: colors.muted,
        fontSize: 13,
        fontStyle: 'italic',
    },
});
