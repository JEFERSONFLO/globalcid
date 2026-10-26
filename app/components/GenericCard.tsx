import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Image,
    Text,
    TouchableOpacity,
    View,
    StyleProp,
    ViewStyle,
    Modal,
    Pressable,
} from "react-native";

type Props = {
    title?: string;
    description?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    imageUri?: string | null;
    number?: string;
    validFrom?: string;
    validUntil?: string;
    isUploading?: boolean;
    onUpload: () => void;
    onEditNumber?: () => void;
    onRemove?: () => void;
    containerStyle?: StyleProp<ViewStyle>;
};

const GenericCard = ({
    title,
    description,
    icon = "document-text",
    imageUri,
    number,
    validFrom,
    validUntil,
    isUploading = false,
    onUpload,
    onEditNumber,
    onRemove,
    containerStyle,
}: Props) => {
    const [previewVisible, setPreviewVisible] = useState(false);
    const isComplete = !!(imageUri && number && validFrom && validUntil);

    return (
        <View
            style={[
                {
                    backgroundColor: colors.cardBackground,
                    borderWidth: 1,
                    borderColor: isComplete ? colors.success : colors.border,
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 16,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                },
                containerStyle,
            ]}
        >
            <View style={{ flexDirection: "row", alignItems: "flex-start", flex: 1 }}>
                <View
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: isComplete ? colors.success : colors.lightPurple,
                        justifyContent: "center",
                        alignItems: "center",
                        marginRight: 12,
                    }}
                >
                    <Ionicons
                        name={icon}
                        size={24}
                        color={isComplete ? colors.white : colors.primary}
                    />
                </View>

                <View style={{ flex: 1 }}>
                    {title && <Text style={{ fontSize: 16, fontWeight: "600", color: colors.black }}>{title}</Text>}
                    {description && (
                        <Text style={{ fontSize: 12, color: colors.muted }}>{description}</Text>
                    )}

                    {imageUri && (
                        <View style={{ marginTop: 4 }}>
                            {number ? (
                                <Text style={{ fontSize: 12, color: colors.success }}>
                                    Número: {number}
                                </Text>
                            ) : onEditNumber ? (
                                <TouchableOpacity onPress={onEditNumber}>
                                    <Text style={{ fontSize: 12, color: colors.primary }}>
                                        + Agregar número
                                    </Text>
                                </TouchableOpacity>
                            ) : null}

                            {validFrom ? (
                                <Text style={{ fontSize: 12, color: colors.success }}>
                                    Válido desde: {validFrom}
                                </Text>
                            ) : number && onEditNumber ? (
                                <TouchableOpacity onPress={onEditNumber}>
                                    <Text style={{ fontSize: 12, color: colors.primary }}>
                                        + Agregar fechas
                                    </Text>
                                </TouchableOpacity>
                            ) : null}

                            {validUntil && (
                                <Text style={{ fontSize: 12, color: colors.success }}>
                                    Válido hasta: {validUntil}
                                </Text>
                            )}
                        </View>
                    )}
                </View>
            </View>

            {imageUri ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    {onEditNumber && (
                        <TouchableOpacity onPress={onEditNumber} style={{ padding: 4 }}>
                            <Ionicons name="pencil" size={20} color={colors.primary} />
                        </TouchableOpacity>
                    )}
                    <View style={{ position: "relative" }}>
                        <TouchableOpacity onPress={() => setPreviewVisible(true)}>
                            <Image
                                source={{ uri: imageUri }}
                                style={{
                                    width: 60,
                                    height: 40,
                                    borderRadius: 6,
                                    borderWidth: 1,
                                    borderColor: colors.border,
                                }}
                            />
                        </TouchableOpacity>
                        {onRemove && (
                            <TouchableOpacity
                                style={{
                                    position: "absolute",
                                    top: -8,
                                    right: -8,
                                    backgroundColor: colors.white,
                                    borderRadius: 12,
                                }}
                                onPress={onRemove}
                                disabled={isUploading}
                            >
                                <Ionicons name="close-circle" size={24} color={colors.error} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            ) : (
                <TouchableOpacity
                    style={{
                        backgroundColor: isUploading ? colors.mediumGray : colors.primary,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 8,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                    }}
                    onPress={onUpload}
                    disabled={isUploading}
                >
                    {isUploading ? (
                        <ActivityIndicator size="small" color={colors.white} />
                    ) : (
                        <>
                            <Ionicons name="cloud-upload" size={20} color={colors.white} />
                            <Text style={{ color: colors.white, fontWeight: "600", fontSize: 12 }}>
                                Subir
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            )}

            {/* Modal de preview */}
            <Modal
                visible={previewVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setPreviewVisible(false)}
            >
                <Pressable
                    style={{
                        flex: 1,
                        backgroundColor: "rgba(0,0,0,0.9)",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                    onPress={() => setPreviewVisible(false)}
                >
                    <Image
                        source={{ uri: imageUri || "" }}
                        style={{ width: "90%", height: "70%", resizeMode: "contain" }}
                    />
                </Pressable>
            </Modal>
        </View>
    );
};

export default GenericCard;
