import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../theme/upload/upload.style";


interface Props {
    label: string;
    required: boolean;
    photoUri?: string;
    onPick: () => void;
    onTake: () => void;
    disabled?: boolean;
}

export const VehiclePhotoItem: React.FC<Props> = ({
    label,
    required,
    photoUri,
    onPick,
    onTake,
    disabled,
}) => {
    return (
        <View style={styles.photoSection}>
            <Text style={styles.photoLabel}>
                {label} {required && <Text style={styles.required}>*</Text>}
            </Text>

            <View style={styles.photoContainer}>
                {photoUri ? (
                    <Image source={{ uri: photoUri }} style={styles.photo} />
                ) : (
                    <View style={styles.photoPlaceholder}>
                        <Ionicons name="car" size={40} color="#ccc" />
                    </View>
                )}
            </View>

            <View style={styles.buttonGroup}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.galleryButton]}
                    onPress={onPick}
                    disabled={disabled}
                >
                    <Ionicons name="image" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Galería</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.cameraButton]}
                    onPress={onTake}
                    disabled={disabled}
                >
                    <Ionicons name="camera" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Cámara</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};
