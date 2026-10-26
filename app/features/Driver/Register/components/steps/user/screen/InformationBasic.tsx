import { useLogin } from "@/features/auth/hooks/useLogindriver";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState } from "react";
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from "react-native";
import StepCompleted from "../../../StepCompleted/StepCompleted";
import { useRegister } from "../hooks/useRegister";


type StepProps = {
  onComplete: () => void;
  onUserRegistered?: (userId: string) => void;
};

const InformationBasic = ({ onComplete, onUserRegistered }: StepProps) => {
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 380;
  const isLargeScreen = width > 768;
  const [isCompleted, setIsCompleted] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    password: "",
    confirmPassword: "",
    telefono: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [formTouched, setFormTouched] = useState(false);

  const { register, loading: registerLoading } = useRegister();
  const { handleLogin, loading: loginLoading } = useLogin(); // <-- Agrega el hook de login

  const loading = registerLoading || loginLoading; // <-- Combina los estados de loading

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormTouched(true);
  };

  const validations = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
  };

  const isPasswordValid =
    validations.length &&
    validations.uppercase &&
    validations.lowercase &&
    validations.specialChar &&
    validations.number;

  const isFormValid =
    formData.nombre.trim() &&
    formData.apellido.trim() &&
    formData.correo.trim() &&
    formData.telefono.trim() &&
    isPasswordValid &&
    formData.password === formData.confirmPassword;

  const handleAutoLogin = async (email: string, password: string) => {
    try {
      console.log("🔐 Intentando login automático...");
      const loginData = {
        email: email,
        password: password,
      };

      const loginResult = await handleLogin(loginData);

      if (loginResult) {
        console.log("✅ Login automático exitoso");
        return true;
      } else {
        console.log("❌ Login automático falló");
        return false;
      }
    } catch (error) {
      console.error("❌ Error en login automático:", error);
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      alert("Por favor completa todos los campos correctamente");
      return;
    }

    // Prepara los datos según tu DTO
    const data = {
      first_name: formData.nombre,
      last_name: formData.apellido,
      email: formData.correo,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      phone: formData.telefono,
    };

    try {
      const result = await register(data);
      console.log("ID del usuario registrado:", result);

      if (result && result.id) {
        console.log("✅ Usuario registrado exitosamente. ID:", result.id);

        // Guardar el paso completado
        await AsyncStorage.setItem("step_information_basic", "completed");

        // 🔐 EJECUTAR LOGIN AUTOMÁTICO
        console.log("🔄 Iniciando login automático...");
        const loginSuccess = await handleAutoLogin(formData.correo, formData.password);

        if (loginSuccess) {
          console.log("🎉 Registro y login completados exitosamente");
          setIsCompleted(true);
          onUserRegistered?.(result.id);
          onComplete();
        } else {
          console.log("⚠️ Registro exitoso pero login falló. Redirigiendo igual...");
          // Aún así completamos el paso pero mostramos advertencia
          setIsCompleted(true);
          onUserRegistered?.(result.id);
          onComplete();
        }
      }
    } catch (err) {
      console.log("❌ Error al registrar:", err);
      alert("Error al registrar usuario. Por favor intenta nuevamente.");
    }
  };

  if (isCompleted) {
    return <StepCompleted onNext={onComplete} />;
  }

  // ... (el resto del componente permanece igual)
  const ValidationIcon = ({ valid }: { valid: boolean }) => (
    <Ionicons
      name={valid ? "checkmark-circle" : "close-circle"}
      size={isSmallScreen ? 14 : 16}
      color={valid ? "#4CAF50" : "#F44336"}
      style={{ marginRight: 6 }}
    />
  );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.scrollContent,
          isSmallScreen && { padding: 15 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado con icono */}
        <View style={styles.header}>
          <View
            style={[
              styles.iconContainer,
              isSmallScreen && { width: 50, height: 50 },
            ]}
          >
            <Ionicons
              name="person-add"
              size={isSmallScreen ? 22 : 28}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.title, isSmallScreen && { fontSize: 18 }]}>
            Información Básica
          </Text>
          <Text style={[styles.subtitle, isSmallScreen && { fontSize: 12 }]}>
            Completa tus datos para crear tu cuenta
          </Text>
        </View>

        {/* Fila para nombre y apellido */}
        <View style={[styles.row, isSmallScreen && { marginBottom: 10 }]}>
          <View
            style={[
              styles.inputContainer,
              styles.flex1,
              formTouched && !formData.nombre && styles.inputError,
              isSmallScreen && { height: 45 },
            ]}
          >
            <Ionicons
              name="person-outline"
              size={isSmallScreen ? 16 : 20}
              color="#999"
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 14 }]}
              placeholder="Nombre"
              value={formData.nombre}
              onChangeText={(value) => handleInputChange("nombre", value)}
              placeholderTextColor="#aaa"
              autoCapitalize="words"
            />
          </View>

          <View style={[styles.spacer, isSmallScreen && { width: 8 }]} />

          <View
            style={[
              styles.inputContainer,
              styles.flex1,
              formTouched && !formData.apellido && styles.inputError,
              isSmallScreen && { height: 45 },
            ]}
          >
            <Ionicons
              name="person-outline"
              size={isSmallScreen ? 16 : 20}
              color="#999"
              style={styles.icon}
            />
            <TextInput
              style={[styles.input, isSmallScreen && { fontSize: 14 }]}
              placeholder="Apellido"
              value={formData.apellido}
              onChangeText={(value) => handleInputChange("apellido", value)}
              placeholderTextColor="#aaa"
              autoCapitalize="words"
            />
          </View>
        </View>

        {/* Teléfono */}
        <View
          style={[
            styles.inputContainer,
            formTouched && !formData.telefono && styles.inputError,
            isSmallScreen && { height: 45, marginBottom: 10 },
          ]}
        >
          <Ionicons
            name="call-outline"
            size={isSmallScreen ? 16 : 20}
            color="#999"
            style={styles.icon}
          />
          <TextInput
            style={[styles.input, isSmallScreen && { fontSize: 14 }]}
            placeholder="Número de teléfono"
            keyboardType="phone-pad"
            value={formData.telefono}
            maxLength={9}
            onChangeText={(value) => handleInputChange("telefono", value)}
            textContentType="telephoneNumber"
            placeholderTextColor="#aaa"
          />
        </View>

        {/* Correo electrónico */}
        <View
          style={[
            styles.inputContainer,
            formTouched && !formData.correo && styles.inputError,
            isSmallScreen && { height: 45, marginBottom: 10 },
          ]}
        >
          <Ionicons
            name="mail-outline"
            size={isSmallScreen ? 16 : 20}
            color="#999"
            style={styles.icon}
          />
          <TextInput
            style={[styles.input, isSmallScreen && { fontSize: 14 }]}
            placeholder="Correo electrónico"
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.correo}
            onChangeText={(value) => handleInputChange("correo", value)}
            placeholderTextColor="#aaa"
          />
        </View>

        {/* Contraseña */}
        <View
          style={[
            styles.inputContainer,
            formTouched && !isPasswordValid && styles.inputError,
            isSmallScreen && { height: 45, marginBottom: 10 },
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={isSmallScreen ? 16 : 20}
            color="#999"
            style={styles.icon}
          />
          <TextInput
            style={[styles.input, isSmallScreen && { fontSize: 14 }]}
            placeholder="Contraseña"
            secureTextEntry={!showPassword}
            value={formData.password}
            onChangeText={(value) => {
              handleInputChange("password", value);
              if (!passwordTouched) setPasswordTouched(true);
            }}
            placeholderTextColor="#aaa"
            autoCapitalize="none"
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={isSmallScreen ? 16 : 20}
              color="#999"
            />
          </TouchableOpacity>
        </View>

        {/* Validaciones de contraseña */}
        {passwordTouched && (
          <View
            style={[
              styles.validationsContainer,
              isSmallScreen && { padding: 10 },
            ]}
          >
            <Text
              style={[styles.passwordInfo, isSmallScreen && { fontSize: 12 }]}
            >
              La contraseña debe cumplir con:
            </Text>

            <View style={styles.validationItem}>
              <ValidationIcon valid={validations.length} />
              <Text
                style={[
                  styles.validationText,
                  validations.length
                    ? styles.validationSuccess
                    : styles.validationError,
                  isSmallScreen && { fontSize: 11 },
                ]}
              >
                Al menos 8 caracteres
              </Text>
            </View>
            <View style={styles.validationItem}>
              <ValidationIcon valid={validations.uppercase} />
              <Text
                style={[
                  styles.validationText,
                  validations.uppercase
                    ? styles.validationSuccess
                    : styles.validationError,
                  isSmallScreen && { fontSize: 11 },
                ]}
              >
                Una letra mayúscula
              </Text>
            </View>
            <View style={styles.validationItem}>
              <ValidationIcon valid={validations.lowercase} />
              <Text
                style={[
                  styles.validationText,
                  validations.lowercase
                    ? styles.validationSuccess
                    : styles.validationError,
                  isSmallScreen && { fontSize: 11 },
                ]}
              >
                Una letra minúscula
              </Text>
            </View>
            <View style={styles.validationItem}>
              <ValidationIcon valid={validations.number} />
              <Text
                style={[
                  styles.validationText,
                  validations.number
                    ? styles.validationSuccess
                    : styles.validationError,
                  isSmallScreen && { fontSize: 11 },
                ]}
              >
                Un número
              </Text>
            </View>
            <View style={styles.validationItem}>
              <ValidationIcon valid={validations.specialChar} />
              <Text
                style={[
                  styles.validationText,
                  validations.specialChar
                    ? styles.validationSuccess
                    : styles.validationError,
                  isSmallScreen && { fontSize: 11 },
                ]}
              >
                Un carácter especial (!@#$%^&*)
              </Text>
            </View>
          </View>
        )}

        {/* Ejemplo de contraseña */}
        <View
          style={[
            styles.exampleContainer,
            isSmallScreen && { marginBottom: 10 },
          ]}
        >
          <Ionicons
            name="information-circle-outline"
            size={isSmallScreen ? 14 : 16}
            color="#666"
            style={{ marginRight: 6 }}
          />
          <Text
            style={[styles.passwordExample, isSmallScreen && { fontSize: 11 }]}
          >
            Ejemplo: Contraseña1@
          </Text>
        </View>

        {/* Confirmar contraseña */}
        <View
          style={[
            styles.inputContainer,
            formTouched &&
            formData.password !== formData.confirmPassword &&
            styles.inputError,
            isSmallScreen && { height: 45, marginBottom: 10 },
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={isSmallScreen ? 16 : 20}
            color="#999"
            style={styles.icon}
          />
          <TextInput
            style={[styles.input, isSmallScreen && { fontSize: 14 }]}
            placeholder="Confirmar contraseña"
            placeholderTextColor="#aaa"
            secureTextEntry={!showConfirmPassword}
            value={formData.confirmPassword}
            onChangeText={(value) =>
              handleInputChange("confirmPassword", value)
            }
            autoCapitalize="none"
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
              size={isSmallScreen ? 16 : 20}
              color="#999"
            />
          </TouchableOpacity>
        </View>

        {/* Mensaje de error general */}
        {formTouched && !isFormValid && (
          <Text style={[styles.errorText, isSmallScreen && { fontSize: 12 }]}>
            Por favor completa todos los campos correctamente
          </Text>
        )}

        {/* Botón de Guardar y Continuar */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={[
            styles.submitButton,
            !isFormValid && styles.submitButtonDisabled,
            isSmallScreen && { padding: 12, marginTop: 5 },
          ]}
          disabled={!isFormValid || loading}
        >
          {loading ? (
            <Text
              style={[
                styles.submitButtonText,
                isSmallScreen && { fontSize: 14 },
              ]}
            >
              {registerLoading ? "Registrando..." : "Iniciando sesión..."}
            </Text>
          ) : (
            <Text
              style={[
                styles.submitButtonText,
                isSmallScreen && { fontSize: 14 },
              ]}
            >
              Guardar y continuar
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </TouchableWithoutFeedback>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F0F7FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  flex1: {
    flex: 1,
  },
  spacer: {
    width: 12,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: "white",
    marginBottom: 12,
  },
  inputError: {
    borderColor: "#F44336",
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    color: "#333",
    fontSize: 16,
  },
  eyeIcon: {
    padding: 4,
  },
  validationsContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
  },
  passwordInfo: {
    marginBottom: 8,
    color: "#333",
    fontSize: 14,
    fontWeight: "600",
  },
  validationItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  validationText: {
    fontSize: 13,
  },
  validationSuccess: {
    color: "#4CAF50",
  },
  validationError: {
    color: "#F44336",
  },
  exampleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  passwordExample: {
    color: "#666",
    fontSize: 13,
    fontStyle: "italic",
  },
  submitButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  errorText: {
    color: "#F44336",
    textAlign: "center",
    marginBottom: 10,
    fontSize: 14,
  },
});

export default InformationBasic;
