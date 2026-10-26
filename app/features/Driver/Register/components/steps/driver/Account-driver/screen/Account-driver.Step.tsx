import OptionsModal from "@/components/OptionsModal";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import StepCompleted from "../../../../StepCompleted/StepCompleted";
import { useAccountDriver } from "../hook/useCreateDriverProfile";

interface AccountdriverStepProps {
  formData?: any;
  updateFormData?: (data: any) => void;
  userId?: string;
  onComplete: () => void;
}

const AccountdriverStep = ({
  formData,
  updateFormData,
  userId,
  onComplete,
}: AccountdriverStepProps) => {
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 380;
  const isLargeScreen = width > 768;

  const [alias, setAlias] = useState(formData?.alias || "");
  const [isAliasAvailable, setIsAliasAvailable] = useState<boolean | null>(
    null
  );
  const [isChecking, setIsChecking] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(
    formData?.profileImage || null
  );
  const [imageUploading, setImageUploading] = useState(false);
  const [showImagePickerModal, setShowImagePickerModal] = useState(false);
  const {
    registerDriver,
    loading: isSubmitting,
    data,
    error,
  } = useAccountDriver();
  const [isCompleted, setIsCompleted] = useState(false);
  const aliasInputRef = useRef<TextInput>(null);
  console.log("UserID en AccountdriverStep:", userId);
  const aliasExamples = [
    "CarlosDriver",
    "MariaTransport",
    "LuisConductor",
    "AnaViajes",
  ];

  const checkAliasAvailability = useCallback(() => {
    if (alias.length < 3) return;

    setIsChecking(true);
    // Simulamos una llamada a la API
    setTimeout(() => {
      const available = Math.random() > 0.3;
      setIsAliasAvailable(available);
      setIsChecking(false);
      updateFormData?.({
        alias,
        aliasAvailable: available,
        // Solo actualizamos si está disponible
        ...(available ? { alias } : {}),
      });
    }, 1000);
  }, [alias, updateFormData]);

  const handleAliasChange = useCallback(
    (text: string) => {
      const filteredText = text.replace(/[^a-zA-Z0-9_]/g, "");
      setAlias(filteredText);
      setIsAliasAvailable(null);
      updateFormData?.({ alias: filteredText, aliasAvailable: false });
    },
    [updateFormData]
  );

  const requestPermissions = useCallback(async (type: "camera" | "library") => {
    if (type === "camera") {
      const { status: cameraStatus } =
        await ImagePicker.requestCameraPermissionsAsync();
      if (cameraStatus !== "granted") {
        Alert.alert(
          "Permiso de cámara denegado",
          "Necesitamos acceso a tu cámara para tomar una foto.",
          [{ text: "Entendido" }]
        );
        return false;
      }
    } else {
      const { status: libraryStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (libraryStatus !== "granted") {
        Alert.alert(
          "Permiso de galería denegado",
          "Necesitamos acceso a tu galería para seleccionar una foto.",
          [{ text: "Entendido" }]
        );
        return false;
      }
    }
    return true;
  }, []);

  const handleImageSelection = useCallback(
    async (type: "camera" | "library") => {
      try {
        setImageUploading(true);
        setShowImagePickerModal(false);

        const hasPermission = await requestPermissions(type);
        if (!hasPermission) return;

        const options: ImagePicker.ImagePickerOptions = {
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        };

        let result;
        if (type === "camera") {
          result = await ImagePicker.launchCameraAsync(options);
        } else {
          result = await ImagePicker.launchImageLibraryAsync(options);
        }

        if (!result.canceled && result.assets?.[0]?.uri) {
          setProfileImage(result.assets[0].uri);
          updateFormData?.({ profileImage: result.assets[0].uri });
        }
      } catch (error) {
        Alert.alert(
          "Error",
          "No se pudo procesar la imagen. Intenta de nuevo."
        );
        console.error("Image picker error:", error);
      } finally {
        setImageUploading(false);
      }
    },
    [requestPermissions, updateFormData]
  );

  const handleInputSubmit = useCallback(() => {
    if (alias.length >= 3) {
      checkAliasAvailability();
    }
  }, [alias, checkAliasAvailability]);

  const AvailabilityIndicator = useCallback(() => {
    if (alias.length === 0) return null;

    if (isChecking) {
      return (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="small" color={colors.muted} />
          <Text style={[styles.statusText, isSmallScreen && { fontSize: 12 }]}>
            Verificando disponibilidad...
          </Text>
        </View>
      );
    }

    if (isAliasAvailable !== null) {
      return (
        <View style={styles.statusContainer}>
          <Ionicons
            name={isAliasAvailable ? "checkmark-circle" : "close-circle"}
            size={isSmallScreen ? 14 : 16}
            color={isAliasAvailable ? colors.success : colors.error}
          />
          <Text
            style={[
              styles.statusText,
              { color: isAliasAvailable ? colors.success : colors.error },
              isSmallScreen && { fontSize: 12 },
            ]}
          >
            {isAliasAvailable
              ? "¡Disponible!"
              : "No disponible. Intenta otro nombre"}
          </Text>
        </View>
      );
    }

    if (alias.length >= 3) {
      return (
        <TouchableOpacity
          style={[styles.checkButton, isSmallScreen && { paddingVertical: 12 }]}
          onPress={checkAliasAvailability}
          disabled={isChecking}
        >
          <Text
            style={[styles.checkButtonText, isSmallScreen && { fontSize: 14 }]}
          >
            Verificar disponibilidad
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <Text style={[styles.minCharsText, isSmallScreen && { fontSize: 12 }]}>
        Mínimo 3 caracteres alfanuméricos para verificar
      </Text>
    );
  }, [
    alias,
    isChecking,
    isAliasAvailable,
    checkAliasAvailability,
    isSmallScreen,
  ]);
  /*   useEffect(() => {
      const checkCompletion = async () => {
        const value = await AsyncStorage.getItem("step_account_driver");
        if (value === "completed") {
          setIsCompleted(true);
        }
      };
      checkCompletion();
    }, []); */

  const handleSubmitProfile = async () => {
    if (!profileImage) {
      Alert.alert("Selecciona una imagen de perfil");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("iduser", userId!);
      formData.append("alias", alias);
      formData.append("avatarUrl", {
        uri: profileImage,
        name: profileImage.split("/").pop(),
        type: "image/jpeg",
      } as any); // TS necesita 'any' en RN

      const response = await registerDriver(formData);
      await AsyncStorage.setItem("step_account_driver", "completed");

      setIsCompleted(true);
      onComplete();
      Alert.alert("Éxito", response.message);
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo enviar el perfil");
    }
  };
  if (isCompleted) {
    return <StepCompleted onNext={onComplete} />;
  }
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
      keyboardVerticalOffset={
        Platform.OS === "ios" ? (isSmallScreen ? 70 : 90) : 0
      }
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isSmallScreen && { padding: 16, paddingTop: 12 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={[
                  styles.avatar,
                  isSmallScreen && { width: 100, height: 100 },
                ]}
              />
            ) : (
              <View
                style={[
                  styles.avatar,
                  styles.avatarPlaceholder,
                  isSmallScreen && { width: 100, height: 100 },
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={isSmallScreen ? 32 : 40}
                  color={colors.mediumGray}
                />
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.editButton,
                isSmallScreen && { width: 32, height: 32 },
              ]}
              onPress={() => setShowImagePickerModal(true)}
              disabled={imageUploading}
            >
              {imageUploading ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Ionicons
                  name="camera-outline"
                  size={isSmallScreen ? 16 : 20}
                  color={colors.white}
                />
              )}
            </TouchableOpacity>
          </View>

          <Text style={[styles.avatarHint, isSmallScreen && { fontSize: 12 }]}>
            Toca para cambiar foto
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          <Text style={[styles.title, isSmallScreen && { fontSize: 19 }]}>
            Nombre de usuario
          </Text>
          <Text
            style={[
              styles.description,
              isSmallScreen && { fontSize: 13, marginBottom: 20 },
            ]}
          >
            Será visible para los pasajeros. Elige uno fácil de recordar y
            profesional.
          </Text>

          {/* Input alias */}
          <View
            style={[
              styles.inputContainer,
              isAliasAvailable === false && styles.inputError,
              isAliasAvailable && styles.inputSuccess,
              isSmallScreen && { height: 48 },
            ]}
          >
            <Text style={[styles.atSymbol, isSmallScreen && { fontSize: 16 }]}>
              @
            </Text>
            <TextInput
              ref={aliasInputRef}
              style={[styles.input, isSmallScreen && { fontSize: 15 }]}
              placeholder="Ej: CarlosDriver"
              value={alias}
              onChangeText={handleAliasChange}
              placeholderTextColor={colors.mediumGray}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              returnKeyType="done"
              onSubmitEditing={handleInputSubmit}
              editable={!isChecking}
            />
          </View>

          {/* Character counter */}
          <Text style={[styles.charCounter, isSmallScreen && { fontSize: 11 }]}>
            {alias.length}/20
          </Text>

          {/* Ejemplos */}
          {/*  <View style={styles.examplesContainer}>
            <Text
              style={[styles.examplesTitle, isSmallScreen && { fontSize: 13 }]}
            >
              Sugerencias:
            </Text>
            <View style={styles.examplesList}>
              {aliasExamples.map((example, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.exampleTag,
                    isSmallScreen && {
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                    },
                  ]}
                  onPress={() => {
                    handleAliasChange(example);
                    aliasInputRef.current?.focus();
                  }}
                >
                  <Text
                    style={[
                      styles.exampleText,
                      isSmallScreen && { fontSize: 12 },
                    ]}
                  >
                    @{example}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View> */}

          {/* Estado de disponibilidad */}
          {/*       <AvailabilityIndicator /> */}
        </View>
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && { opacity: 0.7 }]}
          onPress={handleSubmitProfile}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.submitButtonText}>Finalizar registro</Text>
          )}
        </TouchableOpacity>

        {isSubmitting && (
          <Text style={styles.successMessage}>{data?.message}</Text>
        )}

        {/* Modal para seleccionar origen de la imagen */}
        <OptionsModal
          visible={showImagePickerModal}
          onClose={() => setShowImagePickerModal(false)}
          title="Seleccionar foto de perfil"
          options={[
            {
              label: "Tomar foto",
              icon: (
                <Ionicons
                  name="camera"
                  size={isSmallScreen ? 20 : 22}
                  color={colors.primary}
                />
              ),
              onPress: () => handleImageSelection("camera"),
            },
            {
              label: "Elegir de la galería",
              icon: (
                <Ionicons
                  name="image"
                  size={isSmallScreen ? 20 : 22}
                  color={colors.primary}
                />
              ),
              onPress: () => handleImageSelection("library"),
            },
          ]}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 16,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 8,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  editButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.white,
  },
  avatarHint: {
    fontSize: 13,
    color: colors.muted,
  },
  formSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 54,
    backgroundColor: colors.cardBackground,
    marginBottom: 6,
  },
  inputError: {
    borderColor: colors.error,
  },
  inputSuccess: {
    borderColor: colors.success,
  },
  atSymbol: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.muted,
    marginRight: 6,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    paddingVertical: 14,
  },
  charCounter: {
    fontSize: 12,
    color: colors.mediumGray,
    textAlign: "right",
    marginBottom: 16,
  },
  examplesContainer: {
    marginBottom: 16,
  },
  examplesTitle: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: 8,
    fontWeight: "500",
  },
  examplesList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  exampleTag: {
    backgroundColor: colors.lightPurple,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "500",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    gap: 6,
  },
  statusText: {
    fontSize: 14,
  },
  checkButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  checkButtonText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 15,
    textAlign: "center",
  },
  minCharsText: {
    color: colors.mediumGray,
    fontSize: 13,
    marginTop: 12,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 16,
    width: "100%",
    overflow: "hidden",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 16,
  },
  modalOptionText: {
    fontSize: 16,
    color: colors.text,
  },
  modalDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 10,
  },
  modalCancel: {
    justifyContent: "center",
  },
  modalCancelText: {
    fontSize: 16,
    color: colors.error,
    fontWeight: "600",
    textAlign: "center",
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 24,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  successMessage: {
    marginTop: 16,
    color: colors.success,
    fontSize: 14,
    textAlign: "center",
  },
});

export default AccountdriverStep;
