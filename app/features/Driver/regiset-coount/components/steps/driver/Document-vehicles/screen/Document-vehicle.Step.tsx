import OptionsModal from "@/components/OptionsModal";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Text,
  TouchableOpacity,
} from "react-native";
import DocumentCard from "../components/DocumentCard";
import Header from "../components/Header";
import InfoBox from "../components/InfoBox";
import Progress from "../components/Progress";
import { useDocumentVehicle } from "../hooks/useDocumentVhicle";
import { styles } from "../styles/styles.register";
import { DocumentConfig, DocumentData, DocumentType } from "../types/types";

type Props = {
  onComplete: (documents: DocumentData[]) => void;
};

const DocumentVehicleStep = ({ onComplete }: Props) => {
  const [documents, setDocuments] = useState<
    Record<DocumentType, DocumentData | null>
  >({
    SOAT: null,
    LICENSE: null,
    PROPERTY_CARD: null,
    TECHNICAL_REVIEW: null,
  });

  const [uploading, setUploading] = useState<DocumentType | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<DocumentType | null>(
    null
  );
  const [showCameraOptions, setShowCameraOptions] = useState(false);
  const { registerDocument } = useDocumentVehicle();

  const documentTypes: DocumentConfig[] = [
    {
      type: "SOAT" as DocumentType,
      title: "SOAT",
      description: "Seguro Obligatorio de Accidentes de Tránsito",
      icon: "document-text",
    },
    {
      type: "LICENSE" as DocumentType,
      title: "Licencia de Conducir",
      description: "Licencia de conducir vigente",
      icon: "card",
    },
    {
      type: "PROPERTY_CARD" as DocumentType,
      title: "Tarjeta de Propiedad",
      description: "Documento que acredita la propiedad del vehículo",
      icon: "business",
    },
    {
      type: "TECHNICAL_REVIEW" as DocumentType,
      title: "Revisión Técnica",
      description: "Certificado de revisión técnica vigente",
      icon: "checkmark-circle",
    },
  ];

  // --- FUNCIONES ---
  const requestPermissions = async () => {
    const { status: cameraStatus } =
      await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (cameraStatus !== "granted" || libraryStatus !== "granted") {
      Alert.alert(
        "Permisos necesarios",
        "Necesitamos acceso a la cámara y galería para subir documentos"
      );
      return false;
    }
    return true;
  };

  const handleImageSelection = (uri: string) => {
    if (!selectedDocument) return;
    const newDoc: DocumentData = {
      type: selectedDocument,
      uri,
      name: `${selectedDocument}_${Date.now()}.jpg`,
    };
    setDocuments((prev) => ({ ...prev, [selectedDocument]: newDoc }));
  };

  const takePhoto = async () => {
    if (!(await requestPermissions())) return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
    });
    if (!result.canceled) handleImageSelection(result.assets[0].uri);
    setShowCameraOptions(false);
  };

  const pickFromGallery = async () => {
    if (!(await requestPermissions())) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
    });
    if (!result.canceled) handleImageSelection(result.assets[0].uri);
    setShowCameraOptions(false);
  };

  const openDocumentOptions = (docType: DocumentType) => {
    setSelectedDocument(docType);
    setShowCameraOptions(true);
  };

  const removeDocument = (docType: DocumentType) => {
    Alert.alert(
      "Eliminar documento",
      "¿Seguro que deseas eliminar este documento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => setDocuments((prev) => ({ ...prev, [docType]: null })),
        },
      ]
    );
  };

  const allComplete = Object.values(documents).every(
    (d) => !!d?.uri
  );

  const uploadSingleDocument = async (doc: DocumentData) => {
    setUploading(doc.type);
    try {
      const formData = new FormData();
      formData.append("type", doc.type);
      formData.append("documenturl", {
        uri: doc.uri,
        name: doc.uri.split("/").pop() || `photo_${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);

      await registerDocument(formData);

      Alert.alert("Éxito", `${doc.type} subido correctamente ✅`);
    } catch (e) {
      throw e; // importante para que handleSubmit sepa que falló
    } finally {
      setUploading(null);
    }
  };


  const handleSubmit = async () => {
    if (!allComplete) {
      Alert.alert(
        "Documentos incompletos",
        "Por favor completa todos los documentos antes de continuar."
      );
      return;
    }

    try {
      for (const doc of Object.values(documents)) {
        if (!doc) continue;
        try {
          await uploadSingleDocument(doc);
        } catch {
          Alert.alert(
            "Error",
            `Error al subir ${doc.type}. Intenta nuevamente.`
          );
          return; // Detiene aquí si algún documento falla
        }
      }

      // Solo llega aquí si todos subieron OK
      onComplete(Object.values(documents).filter(Boolean) as DocumentData[]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Error al subir documentos");
    }
  };


  const completedCount = Object.values(documents).filter(
    (d) => !!d?.uri
  ).length;

  return (
    <KeyboardAvoidingView style={styles.container}>
      <Header />

      <Progress completed={completedCount} total={documentTypes.length} />

      {documentTypes.map((doc) => (
        <DocumentCard
          key={doc.type}
          doc={doc}
          document={documents[doc.type] ?? null}
          isUploading={uploading === doc.type}
          onUpload={() => openDocumentOptions(doc.type)}
          onRemove={() => removeDocument(doc.type)}
        />
      ))}

      <InfoBox />

      <TouchableOpacity
        onPress={handleSubmit}
        style={[
          styles.submitButton,
          !allComplete && styles.submitButtonDisabled,
        ]}
        disabled={!allComplete || uploading !== null}
      >
        <Text style={styles.submitButtonText}>
          {uploading ? "Subiendo..." : "Continuar"}
        </Text>
        {!uploading && (
          <Ionicons name="arrow-forward" size={20} color={colors.white} />
        )}
      </TouchableOpacity>

      <OptionsModal
        visible={showCameraOptions}
        onClose={() => setShowCameraOptions(false)}
        title="Seleccionar foto de documento"
        options={[
          {
            label: "Tomar foto",
            icon: <Ionicons name="camera" size={24} color={colors.primary} />,
            onPress: takePhoto,
          },
          {
            label: "Elegir de la galería",
            icon: <Ionicons name="images" size={24} color={colors.primary} />,
            onPress: pickFromGallery,
          },
        ]}
      />

    </KeyboardAvoidingView>
  );
};

export default DocumentVehicleStep;
