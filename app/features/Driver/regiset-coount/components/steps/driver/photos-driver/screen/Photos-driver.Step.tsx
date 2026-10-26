import GenericCard from "@/components/GenericCard";
import InfoBox from "@/components/InfoBox";
import OptionsModal from "@/components/OptionsModal";
import Progress from "@/components/Progress";

import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { usePhotosVehicle } from "../hooks/usePhotos";

type PhotoType =
  | "FRONT"
  | "BACK"
  | "LEFT_SIDE"
  | "RIGHT_SIDE"
  | "DASHBOARD"
  | "FRONT_SEATS"
  | "REAR_SEATS"
  | "LICENSE_PLATE";

type PhotoData = {
  type: PhotoType;
  uri: string;
  name: string;
  uploaded: boolean;
  uploading?: boolean;
};

type PhotosDriverStepProps = {
  onComplete: (photos: PhotoData[]) => void;
};

const PhotosDriverStep = ({ onComplete }: PhotosDriverStepProps) => {
  const { registerPhotoVehicle, loading: uploadingHook } = usePhotosVehicle();

  const [photos, setPhotos] = useState<Record<PhotoType, PhotoData>>({
    FRONT: { type: "FRONT", uri: "", name: "", uploaded: false },
    BACK: { type: "BACK", uri: "", name: "", uploaded: false },
    LEFT_SIDE: { type: "LEFT_SIDE", uri: "", name: "", uploaded: false },
    RIGHT_SIDE: { type: "RIGHT_SIDE", uri: "", name: "", uploaded: false },
    DASHBOARD: { type: "DASHBOARD", uri: "", name: "", uploaded: false },
    FRONT_SEATS: { type: "FRONT_SEATS", uri: "", name: "", uploaded: false },
    REAR_SEATS: { type: "REAR_SEATS", uri: "", name: "", uploaded: false },
    LICENSE_PLATE: {
      type: "LICENSE_PLATE",
      uri: "",
      name: "",
      uploaded: false,
    },
  });

  const [showCameraOptions, setShowCameraOptions] = useState<PhotoType | null>(
    null
  );
  const [uploading, setUploading] = useState<PhotoType | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const photoTypes = [
    {
      type: "LICENSE_PLATE" as PhotoType,
      title: "Placa del Vehículo",
      description: "Foto clara de la placa",
      icon: "document-text",
      priority: 1,
    },
    {
      type: "FRONT" as PhotoType,
      title: "Vista Frontal",
      description: "Foto del frente",
      icon: "car",
      priority: 2,
    },
    {
      type: "BACK" as PhotoType,
      title: "Vista Trasera",
      description: "Foto de la parte trasera",
      icon: "car",
      priority: 2,
    },
    {
      type: "LEFT_SIDE" as PhotoType,
      title: "Perfil Izquierdo",
      description: "Foto del lado izquierdo",
      icon: "car",
      priority: 2,
    },
    {
      type: "RIGHT_SIDE" as PhotoType,
      title: "Perfil Derecho",
      description: "Foto del lado derecho",
      icon: "car",
      priority: 2,
    },
    {
      type: "DASHBOARD" as PhotoType,
      title: "Tablero",
      description: "Foto del tablero",
      icon: "speedometer",
      priority: 3,
    },
    {
      type: "FRONT_SEATS" as PhotoType,
      title: "Asientos Delanteros",
      description: "Foto de los asientos delanteros",
      icon: "people",
      priority: 3,
    },
    {
      type: "REAR_SEATS" as PhotoType,
      title: "Asientos Traseros",
      description: "Foto de los asientos traseros",
      icon: "people",
      priority: 3,
    },
  ].sort((a, b) => a.priority - b.priority);

  const completedPhotos = Object.values(photos).filter(
    (p) => p.uploaded
  ).length;

  const takePhoto = async (type: PhotoType) => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setPhotos((prev) => ({
        ...prev,
        [type]: {
          ...prev[type],
          uri,
          name: uri.split("/").pop() || `photo_${Date.now()}.jpg`,
          uploaded: false,
        },
      }));
    }
    setShowCameraOptions(null);
  };

  const pickFromGallery = async (type: PhotoType) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setPhotos((prev) => ({
        ...prev,
        [type]: {
          ...prev[type],
          uri,
          name: uri.split("/").pop() || `photo_${Date.now()}.jpg`,
          uploaded: false,
        },
      }));
    }
    setShowCameraOptions(null);
  };
 /*  useEffect(() => {
    const checkCompletion = async () => {
      const value = await AsyncStorage.getItem("step_Photos_driver");
      if (value === "completed") {
        setIsCompleted(true);
      }
    };
    checkCompletion();
  }, []); */

  const uploadSinglePhoto = async (photo: PhotoData) => {
    setUploading(photo.type);

    try {
      const formData = new FormData();
      formData.append("type", photo.type);
      formData.append("phofile", {
        uri: photo.uri,
        name: photo.name.split("/").pop() || `photo_${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);
      console.log('data fotos',formData)
      await registerPhotoVehicle(formData);

      // ✅ Marcar la foto como subida
      setPhotos((prev) => ({
        ...prev,
        [photo.type]: { ...prev[photo.type], uploaded: true },
      }));
    } catch (err: any) {
      console.log("error al subir la foto", err);
      Alert.alert("Error", `No se pudo subir la foto ${photo.type}`, err);
      throw err;
    } finally {
      setUploading(null);
    }
  };

  const uploadPhotosSequentially = async () => {
    const confirmedTypes = new Set(
      Object.values(photos).filter((photo) => photo.uploaded).map((photo) => photo.type),
    );
    for (const key of Object.keys(photos) as PhotoType[]) {
      const photo = photos[key];
      if (!photo.uri || photo.uploaded) continue;
      try {
        await uploadSinglePhoto(photo);
        confirmedTypes.add(photo.type);
      } catch {
        return;
      }
    }

    if (confirmedTypes.size === photoTypes.length) {
      setIsCompleted(true);
      onComplete(Object.values(photos).map((photo) => ({ ...photo, uploaded: true })));
    }
  };

  const allComplete = Object.values(photos).every((p) => p.uri);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="camera" size={28} color={colors.primary} />
        </View>
        <Text style={styles.title}>Fotos del Vehículo</Text>
        <Text style={styles.subtitle}>Toma o sube las fotos requeridas</Text>
      </View>

      <Progress completed={completedPhotos} total={photoTypes.length} />

      {photoTypes.map((pt) => {
        const photoData = photos[pt.type];
        return (
          <GenericCard
            key={pt.type}
            title={pt.title}
            description={pt.description}
            icon={pt.icon as any}
            imageUri={photoData.uri}
            isUploading={uploading === pt.type || uploadingHook}
            onUpload={() => setShowCameraOptions(pt.type)}
            onRemove={() =>
              setPhotos((prev) => ({
                ...prev,
                [pt.type]: { ...prev[pt.type], uri: "", uploaded: false },
              }))
            }
          />
        );
      })}

      <InfoBox
        icon="information-circle"
        text="Asegúrate de que todas las fotos sean claras, con buena iluminación y sin reflejos"
        iconColor={colors.primary}
      />

      <TouchableOpacity
        onPress={uploadPhotosSequentially}
        style={[
          styles.submitButton,
          !allComplete && styles.submitButtonDisabled,
        ]}
        disabled={!allComplete || uploading !== null}
      >
        <Text style={styles.submitButtonText}>
          {uploading ? `Subiendo ${uploading}...` : "Subir fotos y continuar"}
        </Text>
        {!uploading && (
          <Ionicons name="arrow-forward" size={20} color={colors.white} />
        )}
      </TouchableOpacity>

      <OptionsModal
        visible={!!showCameraOptions}
        onClose={() => setShowCameraOptions(null)}
        title="Tomar foto"
        options={[
          {
            label: "Tomar foto",
            icon: <Ionicons name="camera" size={20} color={colors.primary} />,
            onPress: () => showCameraOptions && takePhoto(showCameraOptions),
          },
          {
            label: "Galería",
            icon: <Ionicons name="images" size={20} color={colors.primary} />,
            onPress: () =>
              showCameraOptions && pickFromGallery(showCameraOptions),
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingBottom: 20, backgroundColor: colors.background },
  uploadBtn: {
    marginTop: 12,
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  uploadBtnText: { color: colors.white, fontWeight: "600" },
  header: { alignItems: "center", marginBottom: 24, paddingTop: 10 },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.lightPurple,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  submitButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  submitButtonDisabled: { backgroundColor: colors.mediumGray },
  submitButtonText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 16,
    marginRight: 8,
  },
});

export default PhotosDriverStep;
