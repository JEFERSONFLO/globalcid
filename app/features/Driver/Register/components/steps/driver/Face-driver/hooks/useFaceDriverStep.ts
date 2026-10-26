import { requestCameraPermission } from "@/lib/hooks/useCameraPermission";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import { useUploadDriverPhoto } from "../hooks/useFaceDriver";

export function useFaceDriverStep(driverId?: string, onComplete?: () => void) {
  const [permission, requestPermission] = useCameraPermissions();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [photo, setPhoto] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);
  const [cameraType, setCameraType] = useState<CameraType>("front");
  const [cameraReady, setCameraReady] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const { uploadPhoto: uploadPhotoService } = useUploadDriverPhoto();
  const photoTypes = [
    {
      title: "Vista frontal",
      description:
        "Mira directamente a la cámara con el rostro completamente visible",
      icon: "camera",
      key: "front",
      cameraType: "front" as CameraType,
    },
    {
      title: "Perfil izquierdo",
      description: "Gira la cabeza mostrando tu perfil izquierdo",
      icon: "person-circle",
      key: "left",
      cameraType: "front" as CameraType,
    },
    {
      title: "Perfil derecho",
      description: "Gira la cabeza mostrando tu perfil derecho",
      icon: "person-circle",
      key: "right",
      cameraType: "front" as CameraType,
    },
  ];
  const typeMap: Record<string, "FRONTAL" | "IZQUIERDA" | "DERECHA"> = {
    front: "FRONTAL",
    left: "IZQUIERDA",
    right: "DERECHA",
  };
  useEffect(() => {
    (async () => {
      const granted = await requestCameraPermission();
      if (!granted) {
        Alert.alert(
          "Permiso requerido",
          "Debes conceder acceso a la cámara para continuar."
        );
      } else {
        setCameraActive(true);
      }
    })();
  }, []);



  useEffect(() => {
    setCameraActive(true);
  }, []);

  useEffect(() => {
    if (cameraActive) {
      setCameraType(photoTypes[currentPhotoIndex].cameraType);
      setCameraReady(false);
    }
  }, [currentPhotoIndex, cameraActive]);

  const takePhoto = async () => {
    if (cameraRef.current && cameraReady) {
      try {
        const photoTaken = await cameraRef.current.takePictureAsync();
        setPhoto(photoTaken);
        setCameraActive(false);
      } catch (err) {
        Alert.alert("Error", "No se pudo tomar la foto");
      }
    }
  };
  /*   useEffect(() => {
      const checkCompletion = async () => {
        const value = await AsyncStorage.getItem("step_face_driver");
        if (value === "completed") {
          setIsCompleted(true);
        }
      };
      checkCompletion();
    }, []); */
  const handleUploadPhoto = async () => {
    if (!photo) return;

    setIsUploading(true);

    try {
      const formData = new FormData();

      formData.append("driverId", driverId || "");

      formData.append("type", typeMap[photoTypes[currentPhotoIndex].key]);
      formData.append("faceurl", {
        uri: photo.uri,
        name: photo.uri.split("/").pop() || `photo_${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);

      console.log("FormData listo:", formData);

      const response = await uploadPhotoService(formData);

      console.log("Respuesta backend:", response);

      setIsSuccess(true);

      setTimeout(async () => {
        if (currentPhotoIndex < photoTypes.length - 1) {
          setCurrentPhotoIndex(currentPhotoIndex + 1);
          setPhoto(null);
          setIsSuccess(false);
          setCameraActive(true);
        } else {
          Alert.alert(
            "¡Completado!",
            "Todas tus fotos se han subido correctamente."
          );
          await AsyncStorage.setItem("step_face_driver", "completed");
          setIsCompleted(true);
          onComplete?.();
        }
      }, 1500);
    } catch (err: any) {
      console.log("Error al subir foto:", err);
      Alert.alert(
        "Error",
        err.message ||
        "Hubo un problema al subir la foto. Por favor, inténtalo de nuevo."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const retakePhoto = () => {
    setPhoto(null);
    setCameraActive(true);
    setIsSuccess(false);
  };

  const handleCameraReady = () => {
    setCameraReady(true);
  };
  return {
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
  };
}
