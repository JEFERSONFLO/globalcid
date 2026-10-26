import {
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import React, { JSX, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from "react-native";

import CustomAlert from "@/components/CustomAlert";
import { colors } from "@/theme/colors";
import { useQueryClient } from "@tanstack/react-query";

import { router, useLocalSearchParams } from "expo-router";
import { useStepPosition } from "../components/steps/driver/Account-driver/hook/useCreateDriverProfile";
import AccountdriverStep from "../components/steps/driver/Account-driver/screen/Account-driver.Step";
import DocumentvehicleStep from "../components/steps/driver/Document-vehicles/screen/Document-vehicle.Step";
import FacedriverStep from "../components/steps/driver/Face-driver/screen/Face-driver.Step";
import RoutesdriverStep from "../components/steps/driver/Routes-driver/screen/Routes-driver.Step";
import SeatdriverStep from "../components/steps/driver/Seat-driver/screen/Seat-driver.Step";
import VehiclesdriverStep from "../components/steps/driver/Vehicle-driver/screen/Vehicles-driver.Step";
import PhotosDriverStep from "../components/steps/driver/photos-driver/screen/Photos-driver.Step";

export type StepId =
  | "PROFILE_INITIAL"
  | "FACE_VERIFICATION"
  | "VEHICLE"
  | "SELECT_SEAT_VEHICLE"
  | "VEHICLE_DOCUMENTS"
  | "VEHICLE_GALLERY"
  | "ROUTES_VEHICLE"
  | "COMPLETED";

type Step = {
  id: StepId;
  title: string;
  description: string;
  helpText: string;
  icon: React.ReactNode;
  component?: ((onComplete: () => void) => React.ReactNode) | React.ReactNode;
};

export default function DriverRegistrationScreenAccount(): JSX.Element {
  const { stepsItem } = useLocalSearchParams();
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 768;
  const isLargeScreen = width >= 768;
  const { data: stepPostion, isLoading } = useStepPosition();
  const queryClient = useQueryClient();
  const [isInitialized, setIsInitialized] = useState(false);

  console.log('datos del step', stepPostion);

  const steps: Step[] = [
    {
      id: "PROFILE_INITIAL",
      title: "Cuenta de conductor",
      description: "Configura tus credenciales de acceso",
      helpText:
        "Crea un nombre de usuario y contraseña seguros para acceder a tu cuenta de conductor.",
      icon: (
        <MaterialIcons
          name="drive-eta"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => (
        <AccountdriverStep onComplete={onComplete} />
      ),
    },
    {
      id: "FACE_VERIFICATION",
      title: "Verificación facial",
      description: "Protege tu cuenta con reconocimiento facial",
      helpText:
        "La verificación facial ayuda a garantizar la seguridad de tu cuenta y de los pasajeros.",
      icon: (
        <MaterialCommunityIcons
          name="face-recognition"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => (
        <FacedriverStep onComplete={onComplete} />
      ),
    },
    {
      id: "VEHICLE",
      title: "Detalles del vehículo",
      description: "Información básica de tu vehículo",
      helpText:
        "Proporciona información precisa sobre tu vehículo para una mejor experiencia de viaje.",
      icon: (
        <FontAwesome5
          name="car"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => (
        <VehiclesdriverStep onComplete={onComplete} />
      ),
    },
    {
      id: "SELECT_SEAT_VEHICLE",
      title: "Configuración de asientos",
      description: "Indica la cantidad y disposición de asientos",
      helpText:
        "Configura correctamente el número de asientos disponibles para pasajeros.",
      icon: (
        <MaterialCommunityIcons
          name="seat-passenger"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => (
        <SeatdriverStep onComplete={onComplete} />
      ),
    },
    {
      id: "VEHICLE_DOCUMENTS",
      title: "Documentación del vehículo",
      description: "SOAT, revisión técnica y otros documentos",
      helpText:
        "Asegúrate de tener todos los documentos de tu vehículo actualizados antes de subirlos.",
      icon: (
        <MaterialIcons
          name="description"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => (
        <DocumentvehicleStep onComplete={onComplete} />
      ),
    },
    {
      id: "VEHICLE_GALLERY",
      title: "Fotos del vehículo",
      description: "Imágenes claras de tu vehículo por todos los ángulos",
      helpText:
        "Toma fotos claras y bien iluminadas de tu vehículo desde diferentes ángulos.",
      icon: (
        <Ionicons
          name="camera-outline"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => (
        <PhotosDriverStep onComplete={onComplete} />
      ),
    },
    {
      id: "ROUTES_VEHICLE",
      title: "Rutas preferidas",
      description: "Establece tus trayectos habituales",
      helpText:
        "Define las rutas que sueles tomar con frecuencia para optimizar tus viajes.",
      icon: (
        <MaterialCommunityIcons
          name="routes"
          size={isSmallScreen ? 20 : 24}
          color={colors.primary}
        />
      ),
      component: (onComplete) => <RoutesdriverStep onComplete={onComplete} />,
    },
  ];

  const [currentStep, setCurrentStep] = useState(0);
  const [helpVisible, setHelpVisible] = useState(false);
  const totalSteps = steps.length;

  // Función para obtener el índice del paso basado en el stepId
  const getStepIndex = (stepId: string): number => {
    const index = steps.findIndex(step => step.id === stepId);
    return index >= 0 ? index : 0;
  };

  // Efecto para manejar el step del backend
  useEffect(() => {
    if (!isLoading && stepPostion && !isInitialized) {
      console.log('Procesando step del backend:', stepPostion);

      const stepFromBackend = stepPostion.step as StepId;

      // Si el backend devuelve "COMPLETED", redirigir directamente
      if (stepFromBackend === "COMPLETED") {
        console.log('Usuario ya completó el registro, redirigiendo...');
        router.push("/(tabs)");
        return;
      }

      // Obtener el índice del paso
      const stepIndex = getStepIndex(stepFromBackend);

      console.log(`Redirigiendo al paso: ${stepFromBackend} (índice: ${stepIndex})`);
      setCurrentStep(stepIndex);
      setIsInitialized(true);
    }

    // Si hay error o no hay datos, inicializar igualmente
    if (!isLoading && !stepPostion && !isInitialized) {
      console.log('No se pudo obtener el step del backend, usando paso inicial');
      setIsInitialized(true);
    }
  }, [stepPostion, isLoading, isInitialized]);

  // Efecto para manejar el parámetro de URL (stepsItem) - tiene prioridad sobre el backend
  useEffect(() => {
    if (stepsItem && !isInitialized) {
      const stepFromUrl = Array.isArray(stepsItem) ? stepsItem[0] : stepsItem;
      const index = getStepIndex(stepFromUrl);

      if (index >= 0) {
        console.log(`Usando paso desde URL: ${stepFromUrl} (índice: ${index})`);
        setCurrentStep(index);
        setIsInitialized(true);
      }
    }

    // Si no hay stepsItem y ya terminó de cargar, inicializar
    if (!stepsItem && !isLoading && !isInitialized) {
      setIsInitialized(true);
    }
  }, [stepsItem, isLoading, isInitialized]);

  const nextStep = async () => {
    await queryClient.invalidateQueries({ queryKey: ["step"] });
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      router.push("/(tabs)");
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const showHelp = () => {
    setHelpVisible(true);
  };

  // Mostrar loading mientras se obtiene el step del backend

  // Renderiza el paso actual
  const renderCurrentStep = () => {
    const step = steps[currentStep];
    return (
      <View
        key={currentStep}
        style={[
          styles.stepContainer,
          isSmallScreen && styles.stepContainerSmall,
          isMediumScreen && styles.stepContainerMedium,
          isLargeScreen && styles.stepContainerLarge,
        ]}
      >
        <View
          style={[
            styles.stepHeader,
            isSmallScreen && styles.stepHeaderSmall,
            isMediumScreen && styles.stepHeaderMedium,
            isLargeScreen && styles.stepHeaderLarge,
          ]}
        >
          <View
            style={[
              styles.stepIconContainer,
              isSmallScreen && styles.stepIconContainerSmall,
              isMediumScreen && styles.stepIconContainerMedium,
              isLargeScreen && styles.stepIconContainerLarge,
            ]}
          >
            {step.icon}
          </View>
          <View style={styles.stepTitleContainer}>
            <Text
              style={[
                styles.stepNumber,
                isSmallScreen && styles.stepNumberSmall,
                isMediumScreen && styles.stepNumberMedium,
              ]}
            >
              Paso {currentStep + 1} de {totalSteps}
            </Text>
            <Text
              style={[
                styles.stepTitle,
                isSmallScreen && styles.stepTitleSmall,
                isMediumScreen && styles.stepTitleMedium,
              ]}
            >
              {step.title}
            </Text>
            <Text
              style={[
                styles.stepDescription,
                isSmallScreen && styles.stepDescriptionSmall,
                isMediumScreen && styles.stepDescriptionMedium,
              ]}
            >
              {step.description}
            </Text>
          </View>

          {/* Botón de ayuda */}
          <TouchableOpacity
            style={[styles.helpButton, isSmallScreen && styles.helpButtonSmall]}
            onPress={showHelp}
          >
            <Ionicons
              name="help-circle-outline"
              size={isSmallScreen ? 20 : 24}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.stepContent,
            isSmallScreen && styles.stepContentSmall,
            isMediumScreen && styles.stepContentMedium,
          ]}
        >
          {step.component ? (
            typeof step.component === "function" ? (
              step.component(nextStep)
            ) : (
              step.component
            )
          ) : (
            <View
              style={[
                styles.placeholderContainer,
                isSmallScreen && styles.placeholderContainerSmall,
              ]}
            >
              <Ionicons
                name="construct-outline"
                size={isSmallScreen ? 40 : 50}
                color="#ccc"
              />
              <Text
                style={[
                  styles.placeholderText,
                  isSmallScreen && styles.placeholderTextSmall,
                  isMediumScreen && styles.placeholderTextMedium,
                ]}
              >
                Contenido en desarrollo
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const step = steps[currentStep];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <StatusBar
        backgroundColor="white"
        barStyle="dark-content"
        translucent={false}
      />

      {/* Header con indicador de progreso */}
      <View
        style={[
          styles.header,
          isSmallScreen && styles.headerSmall,
          isMediumScreen && styles.headerMedium,
          isLargeScreen && styles.headerLarge,
        ]}
      >
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentStep + 1) / totalSteps) * 100}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[
          styles.scrollInner,
          isSmallScreen && styles.scrollInnerSmall,
          isMediumScreen && styles.scrollInnerMedium,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {renderCurrentStep()}
      </ScrollView>

      <CustomAlert
        visible={helpVisible}
        title={`Ayuda: ${steps[currentStep].title}`}
        message={steps[currentStep].helpText}
        buttons={[
          {
            text: "Entendido",
            onPress: () => setHelpVisible(false),
            mode: "success",
          },
        ]}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    padding: 24,
    paddingBottom: 18,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e8e8e8",
  },
  headerSmall: {
    padding: 20,
    paddingBottom: 16,
  },
  headerMedium: {
    padding: 22,
    paddingBottom: 17,
  },
  headerLarge: {
    padding: 26,
    paddingBottom: 20,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e8e8e8",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  scrollContent: {
    flex: 1,
  },
  scrollInner: {
    paddingBottom: 30,
  },
  scrollInnerSmall: {
    paddingBottom: 25,
  },
  scrollInnerMedium: {
    paddingBottom: 28,
  },
  stepContainer: {
    padding: 24,
  },
  stepContainerSmall: {
    padding: 20,
  },
  stepContainerMedium: {
    padding: 22,
  },
  stepContainerLarge: {
    padding: 26,
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
    padding: 20,
    paddingBottom: 0,
  },
  stepHeaderSmall: {
    marginBottom: 16,
    padding: 16,
    paddingBottom: 0,
  },
  stepHeaderMedium: {
    marginBottom: 18,
    padding: 18,
    paddingBottom: 0,
  },
  stepHeaderLarge: {
    marginBottom: 22,
    padding: 22,
    paddingBottom: 0,
  },
  stepIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#e6f2ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  stepIconContainerSmall: {
    width: 44,
    height: 44,
    marginRight: 14,
  },
  stepIconContainerMedium: {
    width: 48,
    height: 48,
    marginRight: 15,
  },
  stepIconContainerLarge: {
    width: 54,
    height: 54,
    marginRight: 18,
  },
  stepTitleContainer: {
    flex: 1,
    marginRight: 10,
  },
  stepNumber: {
    fontSize: 12,
    color: "#666",
    marginBottom: 6,
    fontWeight: "500",
  },
  stepNumberSmall: {
    fontSize: 11,
    marginBottom: 4,
  },
  stepNumberMedium: {
    fontSize: 11.5,
    marginBottom: 5,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 6,
  },
  stepTitleSmall: {
    fontSize: 14,
    marginBottom: 4,
  },
  stepTitleMedium: {
    fontSize: 15,
    marginBottom: 5,
  },
  stepDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  stepDescriptionSmall: {
    fontSize: 12,
    lineHeight: 18,
  },
  stepDescriptionMedium: {
    fontSize: 13,
    lineHeight: 19,
  },
  helpButton: {
    padding: 8,
    marginLeft: 10,
  },
  helpButtonSmall: {
    padding: 6,
  },
  stepContent: {
    marginTop: 20,
  },
  stepContentSmall: {
    marginTop: 16,
  },
  stepContentMedium: {
    marginTop: 18,
  },
  placeholderContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    marginTop: 10,
  },
  placeholderContainerSmall: {
    padding: 30,
    marginTop: 8,
  },
  placeholderText: {
    marginTop: 15,
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
  placeholderTextSmall: {
    marginTop: 12,
    fontSize: 12,
  },
  placeholderTextMedium: {
    marginTop: 13,
    fontSize: 13,
  },
  footerButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#e8e8e8",
  },
  footerButtonsSmall: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  footerButtonsMedium: {
    paddingHorizontal: 22,
    paddingVertical: 15,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 10,
    minWidth: 120,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonSmall: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    minWidth: 100,
    gap: 6,
  },
  buttonMedium: {
    paddingVertical: 13,
    paddingHorizontal: 20,
    minWidth: 110,
    gap: 7,
  },
  backButton: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  nextButton: {
    backgroundColor: colors.primary,
  },
  backButtonText: {
    color: colors.primary,
    fontWeight: "600",
    fontSize: 14,
  },
  backButtonTextSmall: {
    fontSize: 12,
  },
  backButtonTextMedium: {
    fontSize: 13,
  },
  nextButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  nextButtonTextSmall: {
    fontSize: 12,
  },
  nextButtonTextMedium: {
    fontSize: 13,
  },
  flexSpacer: {
    flex: 1,
  },
});
