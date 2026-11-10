import Header from "@/components/Header";
import { api } from "@/services/axiosInstance";
import { colors } from "@/theme/colors";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDriverMe } from "../VehicleInfo/hooks/useDriverMe";
import { ReviewItem, ReviewStatus, Vehicles } from "../VehicleInfo/types/types.vehicle";

type Category = "face" | "document" | "photo";
type VerificationItem = ReviewItem & {
  url?: string | null;
  number?: string | null;
};

const faceNames: Record<string, string> = {
  FRONTAL: "Rostro frontal", IZQUIERDA: "Rostro izquierdo", DERECHA: "Rostro derecho",
};
const documentNames: Record<string, string> = {
  SOAT: "SOAT", LICENSE: "Licencia de conducir",
  PROPERTY_CARD: "Tarjeta de propiedad", TECHNICAL_REVIEW: "Revisión técnica",
};
const photoNames: Record<string, string> = {
  FRONT: "Vista frontal", BACK: "Vista trasera", LEFT_SIDE: "Lateral izquierdo",
  RIGHT_SIDE: "Lateral derecho", DASHBOARD: "Tablero", FRONT_SEATS: "Asientos delanteros",
  REAR_SEATS: "Asientos traseros", LICENSE_PLATE: "Placa",
};

const statusLabels: Record<ReviewStatus, string> = {
  Approved: "Aprobado", Rejected: "Rechazado", Pending: "En revisión",
};

export default function VerificationScreen() {
  const { data, isLoading, error, refetch } = useDriverMe();
  const [uploading, setUploading] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Recuperar estados y URLs temporales al regresar a la pantalla.
  useFocusEffect(useCallback(() => { void refetch(); }, [refetch]));

  const profile = data?.driverProfile;

  const uploadCorrection = async (
    category: Category,
    item: VerificationItem,
    vehicle?: Vehicles,
    source: "camera" | "gallery" = "gallery",
  ) => {
    if (item.status !== "Rejected") return;
    try {
      const permission = source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permiso necesario", source === "camera"
          ? "Permite acceder a la cámara para tomar la fotografía."
          : "Permite acceder a tus fotografías para reenviar el documento.");
        return;
      }
      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.85,
      };
      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync(pickerOptions)
        : await ImagePicker.launchImageLibraryAsync(pickerOptions);
      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      const form = new FormData();
      form.append("type", item.type);
      const field = category === "face" ? "faceurl" : category === "document" ? "documenturl" : "phofile";
      if (vehicle) form.append("vehicleId", vehicle.id);
      form.append(field, {
        uri: asset.uri,
        name: asset.fileName || `correccion-${Date.now()}.jpg`,
        type: asset.mimeType || "image/jpeg",
      } as unknown as Blob);
      const endpoint = category === "face"
        ? "/register-driver-account-guard/photos/face/user"
        : category === "document"
          ? "/register-driver-account-guard/upload/document/vehicle"
          : "/register-driver-account-guard/addGalleryPhotos";

      setUploading(item.id);
      await api.post(endpoint, form, { headers: { "Content-Type": "multipart/form-data" } });
      await refetch();
      Alert.alert("Enviado", "Tu corrección se envió para una nueva revisión.");
    } catch (err: unknown) {
      const response = err as { response?: { data?: { message?: string | string[] } } };
      const message = response.response?.data?.message;
      Alert.alert("No se pudo reenviar", Array.isArray(message) ? message.join(". ") : message || "Inténtalo nuevamente.");
    } finally {
      setUploading(null);
    }
  };

  const chooseCorrection = (
    category: Category,
    item: VerificationItem,
    vehicle?: Vehicles,
  ) => {
    Alert.alert("Corregir fotografía", "¿Cómo quieres obtener la nueva imagen?", [
      { text: "Tomar foto", onPress: () => void uploadCorrection(category, item, vehicle, "camera") },
      { text: "Elegir de galería", onPress: () => void uploadCorrection(category, item, vehicle, "gallery") },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const renderGroup = (
    title: string,
    category: Category,
    names: Record<string, string>,
    items: VerificationItem[],
    vehicle?: Vehicles,
  ) => {
    // Un único documento vigente por tipo. Los registros históricos más recientes
    // prevalecen cuando existen duplicados anteriores al flujo de correcciones.
    const byType = new Map(items.map(item => [item.type, item]));
    return (
      <View style={styles.section} key={`${category}-${vehicle?.id || "driver"}`}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {Object.entries(names).map(([type, label]) => {
          const item = byType.get(type);
          const state = item?.status;
          const uri = item?.url;
          const key = `${category}-${vehicle?.id || "driver"}-${type}`;
          return (
            <View style={styles.item} key={key}>
              <Text style={styles.itemTitle}>{label}</Text>
              {uri && !imageErrors[uri] ? (
                <Image
                  source={{ uri }}
                  style={styles.photo}
                  resizeMode="contain"
                  onError={() => setImageErrors(prev => ({ ...prev, [uri]: true }))}
                />
              ) : (
                <Text style={styles.missingPhoto}>
                  {uri ? "No se pudo cargar la imagen. Vuelve a entrar para actualizarla." : "Sin imagen enviada"}
                </Text>
              )}
              <Text style={[styles.status, {
                color: state === "Approved" ? colors.success : state === "Rejected" ? colors.error : colors.warning,
              }]}>
                {state ? statusLabels[state] || "Sin revisar" : "Faltante"}
              </Text>
              {item?.rejectionReason ? (
                <Text style={styles.reason}>Observación: {item.rejectionReason}</Text>
              ) : null}
              {item?.status === "Rejected" ? (
                <TouchableOpacity
                  style={[styles.button, uploading !== null && styles.disabled]}
                  disabled={uploading !== null}
                  onPress={() => chooseCorrection(category, item, vehicle)}
                >
                  {uploading === item.id ? <ActivityIndicator color={colors.white} /> : (
                    <Text style={styles.buttonText}>Corregir y reenviar</Text>
                  )}
                </TouchableOpacity>
              ) : null}
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Verificación de identidad" white={true} />
      {isLoading && !data ? (
        <ActivityIndicator style={styles.center} size="large" color={colors.primary} />
      ) : error || !profile ? (
        <View style={styles.center}>
          <Text>No se pudo cargar la verificación del conductor.</Text>
          <TouchableOpacity onPress={() => void refetch()} style={styles.button}>
            <Text style={styles.buttonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Estado general</Text>
            <Text style={styles.status}>{statusLabels[profile.status as ReviewStatus] || profile.status}</Text>
            {profile.rejectionReason ? <Text style={styles.reason}>{profile.rejectionReason}</Text> : null}
            <Text style={styles.note}>Solo los elementos rechazados pueden reenviarse para revisión.</Text>
          </View>
          {renderGroup("Identidad del conductor", "face", faceNames, profile.faces || [])}
          {(profile.vehicles || []).map(vehicle => (
            <View key={vehicle.id}>
              <Text style={styles.vehicleTitle}>{vehicle.brand} {vehicle.model} · {vehicle.plate || "Sin placa"}</Text>
              {renderGroup("Documentos del vehículo", "document", documentNames,
                (vehicle.documents || []).map(item => ({ ...item, url: item.fileUrl })), vehicle)}
              {renderGroup("Fotos del vehículo", "photo", photoNames, vehicle.photos || [], vehicle)}
            </View>
          ))}
          {!(profile.vehicles || []).length ? (
            <Text style={styles.note}>No hay vehículos registrados.</Text>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  content: { padding: 16, paddingBottom: 42 },
  section: { backgroundColor: colors.white, borderRadius: 12, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 14 },
  vehicleTitle: { fontSize: 17, fontWeight: "700", color: colors.primary, marginBottom: 12 },
  item: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 12 },
  itemTitle: { fontSize: 15, fontWeight: "600", color: colors.text, marginBottom: 8 },
  photo: { width: "100%", height: 165, backgroundColor: colors.background, borderRadius: 8 },
  missingPhoto: { color: colors.muted, marginBottom: 8 },
  status: { fontSize: 14, fontWeight: "700", marginTop: 8, color: colors.primary },
  reason: { color: colors.error, marginTop: 8, fontSize: 14 },
  note: { color: colors.muted, fontSize: 13, marginTop: 8 },
  button: { backgroundColor: colors.primary, padding: 12, borderRadius: 8, alignItems: "center", marginTop: 12 },
  buttonText: { color: colors.white, fontWeight: "700" },
  disabled: { opacity: 0.6 },
});
