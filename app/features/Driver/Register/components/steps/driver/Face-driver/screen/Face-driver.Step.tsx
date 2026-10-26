import { requestCameraPermission } from "@/lib/hooks/useCameraPermission";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { CameraView } from "expo-camera";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import StepCompleted from "../../../../StepCompleted/StepCompleted";
import { useFaceDriverStep } from "../hooks/useFaceDriverStep";
const { width } = Dimensions.get("window");
interface FaceDriverStepProps {
  onComplete: () => void;
  driverId?: string;
}

const FacedriverStep = ({ onComplete, driverId }: FaceDriverStepProps) => {



  const {
    permission,
    requestPermission,
    cameraRef,
    cameraType,
    cameraReady,
    photo,
    isUploading,
    cameraActive,
    isSuccess,
    currentPhotoIndex,
    photoTypes,
    takePhoto,
    handleUploadPhoto,
    retakePhoto,
    setCameraReady,
    setCameraActive,
    handleCameraReady, isCompleted
  } = useFaceDriverStep(driverId, onComplete);

  if (isCompleted) {
    return <StepCompleted onNext={onComplete} />;
  }
  if (permission === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Solicitando permisos de cámara...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>No se concedió permiso para la cámara.</Text>
        <TouchableOpacity
          onPress={async () => {
            const granted = await requestCameraPermission();
          }}
        >
          <Text>Conceder permisos</Text>
        </TouchableOpacity>

      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Verificación Facial</Text>
        <Text style={styles.headerSubtitle}>
          Paso {currentPhotoIndex + 1} de {photoTypes.length}
        </Text>
      </View>

      <View style={styles.photoIndicator}>
        {photoTypes.map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicatorDot,
              index === currentPhotoIndex && styles.indicatorDotActive,
              index < currentPhotoIndex && styles.indicatorDotCompleted,
            ]}
          />
        ))}
      </View>

      <View style={styles.photoInstructions}>
        <Ionicons
          name={photoTypes[currentPhotoIndex].icon as any}
          size={40}
          color={colors.primary}
        />
        <Text style={styles.instructionTitle}>
          {photoTypes[currentPhotoIndex].title}
        </Text>
        <Text style={styles.instructionDescription}>
          {photoTypes[currentPhotoIndex].description}
        </Text>
      </View>

      <View style={styles.photoPreview}>
        {photo ? (
          <>
            <Image
              source={{ uri: photo.uri }}
              style={styles.previewImage}
              resizeMode="contain"
            />

            {isSuccess ? (
              <View style={styles.successOverlay}>
                <Ionicons name="checkmark-circle" size={50} color="white" />
                <Text style={styles.successText}>¡Foto verificada!</Text>
              </View>
            ) : null}
          </>
        ) : cameraActive ? (
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={cameraType}
            onCameraReady={handleCameraReady}
          >
            <View style={styles.cameraOverlay}>
              {/*  <View style={styles.cameraGuide} /> */}
              <TouchableOpacity
                style={[
                  styles.shutterButton,
                  !cameraReady && styles.shutterButtonDisabled,
                ]}
                onPress={takePhoto}
                disabled={!cameraReady}
              >
                <View style={styles.shutterCircle} />
              </TouchableOpacity>
            </View>
          </CameraView>
        ) : (
          <View style={styles.placeholderCamera}>
            <Ionicons name="camera" size={50} color="#ccc" />
            <Text style={styles.placeholderText}>Preparando cámara...</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {photo && (
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <TouchableOpacity
              style={[
                styles.button,
                styles.primaryButton,
                isUploading && { opacity: 0.7 },
              ]}
              onPress={handleUploadPhoto}
              disabled={isUploading}
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Ionicons name="cloud-upload" size={18} color="white" />
                  <Text style={styles.buttonText}>Subir foto</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={retakePhoto}
              disabled={isUploading} // opcional: bloquear retake mientras sube
            >
              <Ionicons name="refresh" size={18} color={colors.primary} />
              <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                Volver a tomar
              </Text>
            </TouchableOpacity>
          </View>
        )}
        {/* 
        {photo ? (
          <>
            {!isUploading && !isSuccess ? (
              <>
                <TouchableOpacity
                  style={[styles.button, styles.primaryButton]}
                  onPress={handleUploadPhoto}
                >
                  <Ionicons name="cloud-upload" size={18} color="white" />
                  <Text style={styles.buttonText}>Subir foto</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.secondaryButton]}
                  onPress={retakePhoto}
                >
                  <Ionicons name="refresh" size={18} color={colors.primary} />
                  <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                    Volver a tomar
                  </Text>
                </TouchableOpacity>
              </>
            ) : isUploading ? (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.uploadingText}>Subiendo foto...</Text>
              </View>
            ) : null}
          </>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => setCameraActive(true)}
          >
            <Ionicons name="camera" size={18} color="white" />
            <Text style={styles.buttonText}>Abrir cámara</Text>
          </TouchableOpacity>
        )} */}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 16,
    paddingTop: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  photoIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ddd",
    marginHorizontal: 4,
  },
  indicatorDotActive: {
    backgroundColor: colors.primary,
    transform: [{ scale: 1.2 }],
  },
  indicatorDotCompleted: {
    backgroundColor: "#4CAF50",
  },
  photoInstructions: {
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    textAlign: "center",
    color: "#333",
  },
  instructionDescription: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    color: "#666",
    lineHeight: 20,
  },
  photoPreview: {
    height: width * 0.7,
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    marginBottom: 20,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    position: "relative",
  },
  camera: {
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: 300,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 20,
  },
  shutterButton: {
    marginBottom: 10,
  },
  shutterCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "white",
    borderWidth: 3,
    borderColor: colors.primary,
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  placeholderCamera: {
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  placeholderText: {
    marginTop: 10,
    color: "#999",
  },
  successOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(76, 175, 80, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  successText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  actions: {
    marginBottom: 20,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    marginLeft: 8,
    fontSize: 14,
  },
  secondaryButtonText: {
    color: colors.primary,
  },
  uploadingContainer: {
    alignItems: "center",
    padding: 15,
  },
  uploadingText: {
    marginTop: 10,
    color: "#666",
  },
  progressText: {
    alignItems: "center",
  },
  progress: {
    color: "#666",
    fontSize: 12,
  },
  shutterButtonDisabled: {
    opacity: 0.5,
  },
});

export default FacedriverStep;
