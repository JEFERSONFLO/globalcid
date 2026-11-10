import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    ActivityIndicator,
    Image,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { styles } from "../styles/styles.register";
import { DocumentData, DocumentType } from "../types/types";

type Props = {
    doc: {
        type: DocumentType;
        title: string;
        description: string;
        icon: keyof typeof Ionicons.glyphMap;
    };
    document: DocumentData | null;
    isUploading: boolean;
    onUpload: () => void;
    onRemove: () => void;
};

const DocumentCard = ({
    doc,
    document,
    isUploading,
    onUpload,
    onRemove,
}: Props) => {
    const isComplete = !!document?.uri;

    return (
        <View
            style={[styles.documentCard, isComplete && styles.documentCardComplete]}
        >
            <View style={styles.documentInfo}>
                <View
                    style={[
                        styles.documentIcon,
                        isComplete && styles.documentIconComplete,
                    ]}
                >
                    <Ionicons
                        name={doc.icon}
                        size={24}
                        color={isComplete ? colors.white : colors.primary}
                    />
                </View>
                <View style={styles.documentText}>
                    <Text style={styles.documentTitle}>{doc.title}</Text>
                    <Text style={styles.documentDescription}>{doc.description}</Text>

                </View>
            </View>

            {document?.uri ? (
                <View style={styles.documentActions}>
                    <View style={styles.documentPreview}>
                        <Image
                            source={{ uri: document.uri }}
                            style={styles.documentImage}
                        />
                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={onRemove}
                            disabled={isUploading}
                        >
                            <Ionicons name="close-circle" size={24} color={colors.error} />
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <TouchableOpacity
                    style={[
                        styles.uploadButton,
                        isUploading && styles.uploadButtonDisabled,
                    ]}
                    onPress={onUpload}
                    disabled={isUploading}
                >
                    {isUploading ? (
                        <ActivityIndicator size="small" color={colors.white} />
                    ) : (
                        <>
                            <Ionicons name="cloud-upload" size={20} color={colors.white} />
                            <Text style={styles.uploadButtonText}>Subir</Text>
                        </>
                    )}
                </TouchableOpacity>
            )}
        </View>
    );
};

export default DocumentCard;
