import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";
import { VehiclePhoto, VehiclePhotoType } from "../types/vechiclePhoto.type";

export const useVehiclePhotoManager = () => {
    const [photos, setPhotos] = useState<VehiclePhoto[]>([]);

    const pickImage = async (type: VehiclePhotoType) => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permisos requeridos', 'Necesitamos acceso a tu galería para subir fotos');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images", "videos"],
                quality: 1,
                base64: true,
            });

            if (!result.canceled) {
                const newPhoto = { uri: result.assets[0].uri, type };
                setPhotos(prev => {
                    // Reemplazar si ya existe una foto de este tipo
                    const filtered = prev.filter(p => p.type !== type);
                    return [...filtered, newPhoto];
                });
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'No se pudo seleccionar la imagen');
        }
    };

    const takePhoto = async (type: VehiclePhotoType) => {
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permisos requeridos', 'Necesitamos acceso a tu cámara para tomar fotos');
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ["images", "videos"],
                quality: 1,
                base64: true,
            });

            if (!result.canceled) {
                const newPhoto = { uri: result.assets[0].uri, type };
                setPhotos(prev => {
                    const filtered = prev.filter(p => p.type !== type);
                    return [...filtered, newPhoto];
                });
            }
        } catch (error) {
            console.error('Error taking photo:', error);
            Alert.alert('Error', 'No se pudo tomar la foto');
        }
    };

    const getPhotoForType = (type: VehiclePhotoType) =>
        photos.find((p) => p.type === type);
    return {
        photos,
        pickImage,
        takePhoto,
        getPhotoForType,
    };
};
